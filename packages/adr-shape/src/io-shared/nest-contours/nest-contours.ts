import { itemAt, valueOf } from "../../assert";
import { flattenBezier } from "../../bezier";
import { pathSegments, type IPath } from "../../path";
import { polygonArea, windingNumber } from "../../polygon";
import { DEFAULT_FLATTEN_TOLERANCE, EPSILON } from "../../units";
import type { IVec2 } from "../../vector";

/** Nombre de points visé au plus pour l'ensemble des polylignes. */
const MAX_POINTS = 4_000_000;

/** Nombre de cases au plus où inscrire un tracé ; au-delà, il va dans la liste des grands. */
const MAX_CELLS = 64;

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
 * Norme 1 d'un vecteur : un majorant de sa longueur, sans racine carrée.
 *
 * @param vector - Vecteur.
 * @returns La somme des valeurs absolues.
 */
function manhattan({ x, y }: IVec2): number {
  return Math.abs(x) + Math.abs(y);
}

/**
 * Tolérance d'aplatissement qui garde l'ensemble des polylignes sous `MAX_POINTS` points : celle
 * par défaut pour un dessin réaliste, plus lâche pour des milliers de courbes kilométriques d'un
 * fichier hostile (l'imbrication n'a pas besoin de la précision de fabrication).
 *
 * Le nombre de points d'un segment est au plus √(0,75 · L / tolérance), L étant la longueur de
 * son polygone de contrôle (formule de Wang, voir `flattenBezier`) : la somme donne la tolérance. L est
 * majorée sans calculer les segments, pour ne pas ralentir un dessin ordinaire.
 *
 * @param paths - Tracés.
 * @returns La tolérance (mm).
 */
function nestingTolerance(paths: readonly IPath[]): number {
  let roots = 0;
  for (const path of paths) {
    let previous = itemAt(path.anchors, path.anchors.length - 1);
    for (const anchor of path.anchors) {
      const handles = manhattan(previous.handleOut) + manhattan(anchor.handleIn);
      const { x, y } = previous.position;
      const chord = Math.abs(anchor.position.x - x) + Math.abs(anchor.position.y - y);
      roots += Math.sqrt(chord + 2 * handles);
      previous = anchor;
    }
  }
  return Math.max(DEFAULT_FLATTEN_TOLERANCE, 0.75 * (roots / MAX_POINTS) ** 2);
}

/**
 * Aplatit un tracé et mesure son aire et sa boîte.
 *
 * @param path - Tracé fermé.
 * @param index - Rang du tracé.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @returns Le tracé aplati.
 */
function flatten(path: IPath, index: number, tolerance: number): IFlatPath {
  // `flattenBezier` segment par segment plutôt que `flattenPath` : son cache, indexé par des
  // ancres jetables (l'import en crée des milliers), retiendrait les polylignes jusqu'au
  // prochain ramasse-miettes complet et ralentirait chaque collection intermédiaire.
  const points: IVec2[] = [];
  for (const segment of pathSegments(path)) {
    for (const point of flattenBezier(segment, { tolerance }).points.slice(0, -1))
      points.push(point);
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
 * Plus petit des tracés d'une liste qui en contient un autre.
 *
 * @param candidates - Tracés par aire décroissante : le dernier qui contient `flat` est le plus
 *   petit. Chercher depuis la fin trouve tout de suite le conteneur de contours concentriques.
 * @param flat - Tracé contenu.
 * @returns Le conteneur, ou `undefined`.
 */
function smallestContaining(
  candidates: readonly IFlatPath[],
  flat: IFlatPath,
): IFlatPath | undefined {
  for (let index = candidates.length - 1; index >= 0; index -= 1) {
    const outer = itemAt(candidates, index);
    if (outer.area > flat.area && contains(outer, flat)) return outer;
  }
  return undefined;
}

/**
 * Grille uniforme sur la boîte de tous les tracés (environ une case par tracé) ; chaque case
 * liste, par aire décroissante, les tracés inscrits dont la boîte la recouvre.
 *
 * Un conteneur recouvre la boîte du tracé contenu, donc la case de n'importe lequel de ses
 * points : seuls les tracés de cette case sont des candidats. La recherche, quadratique sans
 * index, dominait l'import d'un dessin de plusieurs milliers de boucles.
 *
 * Un tracé qui recouvrirait beaucoup de cases va dans une liste à part, toujours consultée :
 * des milliers de grands contours superposés rempliraient sinon des centaines de millions de
 * cases.
 */
class BoxGrid {
  private readonly cells = new Map<number, IFlatPath[]>();
  private readonly large: IFlatPath[] = [];
  private readonly minX: number;
  private readonly minY: number;
  private readonly cellWidth: number;
  private readonly cellHeight: number;
  private readonly columns: number;

  /**
   * Dimensionne la grille, vide.
   *
   * @param flats - Tous les tracés à inscrire.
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
   * Inscrit un tracé dans les cases que recouvre sa boîte, ou dans la liste des grands.
   *
   * @param flat - Tracé aplati, d'aire au plus égale à celle des tracés déjà inscrits.
   */
  add(flat: IFlatPath): void {
    const [top, bottom] = [this.row(flat.minY), this.row(flat.maxY)];
    const [left, right] = [this.column(flat.minX), this.column(flat.maxX)];
    if ((bottom - top + 1) * (right - left + 1) > MAX_CELLS) {
      this.large.push(flat);
      return;
    }
    for (let row = top; row <= bottom; row += 1) {
      for (let column = left; column <= right; column += 1) {
        const key = row * this.columns + column;
        const cell = this.cells.get(key);
        if (cell) cell.push(flat);
        else this.cells.set(key, [flat]);
      }
    }
  }

  /**
   * Plus petit tracé inscrit qui en contient un autre (les conteneurs d'un tracé forment une
   * chaîne, des tracés fermés ne se croisant pas).
   *
   * @param flat - Tracé dont on cherche le conteneur, plus petit que les tracés inscrits.
   * @returns Le conteneur, ou `undefined` pour un tracé de premier niveau.
   */
  containerOf(flat: IFlatPath): IFlatPath | undefined {
    const { x, y } = itemAt(flat.points, 0);
    const cell = this.cells.get(this.row(y) * this.columns + this.column(x)) ?? [];
    // Un conteneur des cases est plus petit que tout grand conteneur : si l'un contenait l'autre
    // dans le sens inverse, sa boîte couvrirait au moins autant de cases.
    return smallestContaining(cell, flat) ?? smallestContaining(this.large, flat);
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
  const tolerance = nestingTolerance(paths);
  const flats = paths
    .map((path, index) => flatten(path, index, tolerance))
    .filter(({ area }) => area > EPSILON)
    .sort((a, b) => b.area - a.area);
  const depth = new Map<number, number>();
  const holes = new Map<number, number[]>();
  const grid = new BoxGrid(flats);
  for (const flat of flats) {
    const container = grid.containerOf(flat);
    grid.add(flat);
    const level = container ? valueOf(depth, container.index) + 1 : 0;
    depth.set(flat.index, level);
    if (container && level % 2 === 1) valueOf(holes, container.index).push(flat.index);
    else holes.set(flat.index, []);
  }
  return [...holes.keys()]
    .sort((a, b) => a - b)
    .map((outer) => ({ outer, holes: valueOf(holes, outer).sort((a, b) => a - b) }));
}
