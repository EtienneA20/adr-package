import { itemAt, valueOf } from "../../assert";
import { flattenBezier } from "../../bezier";
import { pathSegments, type IPath } from "../../path";
import { polygonArea, windingNumber } from "../../polygon";
import { EPSILON } from "../../units";
import type { IVec2 } from "../../vector";

/** Contour formé : indices d'un tracé extérieur et de ses trous. */
interface INestedContour {
  readonly outer: number;
  readonly holes: readonly number[];
}

/** Tracé aplati, avec son aire et sa boîte (préfiltre des tests d'inclusion). */
interface IFlatPath {
  readonly index: number;
  readonly points: readonly IVec2[];
  readonly area: number;
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

/**
 * Aplatit un tracé et mesure son aire et sa boîte.
 *
 * @param path - Tracé fermé.
 * @param index - Rang du tracé.
 * @returns Le tracé aplati.
 */
function flatten(path: IPath, index: number): IFlatPath {
  // `flattenBezier` segment par segment plutôt que `flattenPath` : son cache, indexé par des
  // ancres jetables (l'import en crée des milliers), retiendrait les polylignes jusqu'au
  // prochain ramasse-miettes complet et ralentirait chaque collection intermédiaire.
  const points: IVec2[] = [];
  for (const segment of pathSegments(path)) {
    points.push(...flattenBezier(segment).points.slice(0, -1));
  }
  // Boucle plutôt que `Math.min(...xs)` : pas de tableaux intermédiaires, et pas de
  // `RangeError` sur une polyligne de plusieurs centaines de milliers de points.
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const { x, y } of points) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { index, points, area: Math.abs(polygonArea(points)), minX, minY, maxX, maxY };
}

/**
 * Indique si un tracé en contient un autre plus petit : boîte englobante, puis indice
 * d'enroulement d'un point du petit.
 *
 * @param outer - Tracé candidat.
 * @param inner - Tracé testé, d'aire strictement plus petite.
 * @returns `true` si `inner` est dans `outer`.
 */
function contains(outer: IFlatPath, inner: IFlatPath): boolean {
  const boxed =
    outer.minX <= inner.minX &&
    outer.minY <= inner.minY &&
    outer.maxX >= inner.maxX &&
    outer.maxY >= inner.maxY;
  return boxed && windingNumber(itemAt(inner.points, 0), outer.points) !== 0;
}

/**
 * Grille uniforme sur la boîte de tous les tracés (environ une case par tracé) ; chaque case
 * liste, par aire décroissante, les tracés dont la boîte la recouvre.
 *
 * Un conteneur recouvre la boîte du tracé contenu, donc la case de n'importe lequel de ses
 * points : seuls les tracés de cette case sont des candidats. La recherche, quadratique sans
 * index, dominait l'import d'un dessin de plusieurs milliers de boucles.
 */
class BoxGrid {
  private readonly cells = new Map<number, IFlatPath[]>();
  private readonly minX: number;
  private readonly minY: number;
  private readonly cellWidth: number;
  private readonly cellHeight: number;
  private readonly columns: number;

  /**
   * Indexe des tracés.
   *
   * @param flats - Tracés aplatis, par aire décroissante (ordre conservé dans chaque case).
   */
  constructor(flats: readonly IFlatPath[]) {
    let maxX = -Infinity;
    let maxY = -Infinity;
    this.minX = Infinity;
    this.minY = Infinity;
    for (const flat of flats) {
      this.minX = Math.min(this.minX, flat.minX);
      this.minY = Math.min(this.minY, flat.minY);
      maxX = Math.max(maxX, flat.maxX);
      maxY = Math.max(maxY, flat.maxY);
    }
    this.columns = Math.max(1, Math.ceil(Math.sqrt(flats.length)));
    this.cellWidth = (maxX - this.minX) / this.columns;
    this.cellHeight = (maxY - this.minY) / this.columns;
    for (const flat of flats) this.add(flat);
  }

  /**
   * Colonne d'une abscisse.
   *
   * @param x - Abscisse, dans la boîte des tracés.
   * @returns La colonne, de 0 à `columns - 1`.
   */
  private column(x: number): number {
    return Math.min(this.columns - 1, Math.floor((x - this.minX) / this.cellWidth));
  }

  /**
   * Ligne d'une ordonnée.
   *
   * @param y - Ordonnée, dans la boîte des tracés.
   * @returns La ligne, de 0 à `columns - 1`.
   */
  private row(y: number): number {
    return Math.min(this.columns - 1, Math.floor((y - this.minY) / this.cellHeight));
  }

  /**
   * Inscrit un tracé dans les cases que recouvre sa boîte.
   *
   * @param flat - Tracé aplati.
   */
  private add(flat: IFlatPath): void {
    for (let row = this.row(flat.minY); row <= this.row(flat.maxY); row += 1) {
      for (let column = this.column(flat.minX); column <= this.column(flat.maxX); column += 1) {
        const key = row * this.columns + column;
        const cell = this.cells.get(key);
        if (cell) cell.push(flat);
        else this.cells.set(key, [flat]);
      }
    }
  }

  /**
   * Plus petit tracé qui en contient un autre : le dernier qui le contient parmi ceux qui le
   * précèdent dans la case de son premier point (les conteneurs d'un tracé forment une
   * chaîne, des tracés fermés ne se croisant pas).
   *
   * @param flat - Tracé indexé dont on cherche le conteneur.
   * @returns Le conteneur, ou `undefined` pour un tracé de premier niveau.
   */
  containerOf(flat: IFlatPath): IFlatPath | undefined {
    const { x, y } = itemAt(flat.points, 0);
    let container: IFlatPath | undefined;
    for (const outer of valueOf(this.cells, this.row(y) * this.columns + this.column(x))) {
      if (outer === flat) break;
      if (outer.area > flat.area && contains(outer, flat)) container = outer;
    }
    return container;
  }
}

/**
 * Regroupe des tracés fermés en contours par imbrication, comme la règle de remplissage
 * `evenodd` : un tracé contenu dans un nombre pair d'autres est un extérieur, dans un nombre
 * impair un trou du plus petit qui le contient. Un tracé d'aire nulle est écarté. Les
 * tracés sont traités du plus grand au plus petit, pour que le parent de chacun soit connu
 * avant lui.
 *
 * @param paths - Tracés fermés (mm).
 * @returns Les contours, dans l'ordre des tracés extérieurs.
 * @internal
 */
export function nestContours(paths: readonly IPath[]): INestedContour[] {
  const flats = paths
    .map(flatten)
    .filter(({ area }) => area > EPSILON)
    .sort((a, b) => b.area - a.area);
  const depth = new Map<number, number>();
  const holes = new Map<number, number[]>();
  const grid = new BoxGrid(flats);
  for (const flat of flats) {
    const container = grid.containerOf(flat);
    const level = container ? valueOf(depth, container.index) + 1 : 0;
    depth.set(flat.index, level);
    if (container && level % 2 === 1) valueOf(holes, container.index).push(flat.index);
    else holes.set(flat.index, []);
  }
  return [...holes.keys()]
    .sort((a, b) => a - b)
    .map((outer) => ({ outer, holes: valueOf(holes, outer).sort((a, b) => a - b) }));
}
