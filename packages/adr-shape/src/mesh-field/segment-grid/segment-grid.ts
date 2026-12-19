import type { IVec2 } from "../../vector";

/**
 * Segment prêt pour les calculs de distance.
 *
 * @internal
 */
export interface IGridSegment {
  /** Abscisse du début. */
  readonly ax: number;
  /** Ordonnée du début. */
  readonly ay: number;
  /** Composante x du segment. */
  readonly dx: number;
  /** Composante y du segment. */
  readonly dy: number;
  /** Inverse du carré de la longueur (0 pour un segment nul ou infime). */
  readonly inverse: number;
}

/** Décalage d'une case voisine. */
interface INeighbour {
  /** Colonnes. */
  readonly di: number;
  /** Lignes. */
  readonly dj: number;
}

/** Les huit cases voisines. */
const NEIGHBOURS: readonly INeighbour[] = [
  { di: -1, dj: -1 },
  { di: -1, dj: 0 },
  { di: -1, dj: 1 },
  { di: 0, dj: -1 },
  { di: 0, dj: 1 },
  { di: 1, dj: -1 },
  { di: 1, dj: 0 },
  { di: 1, dj: 1 },
];

/** Masque des indices de case : 2^15 cases par axe, clés entières petites (rapides en table). */
const CELL_MASK = 0x7fff;

/**
 * Nombre maximal de cases sur la plus grande dimension des segments : au-delà, les cases sont
 * plus grandes que la distance de recherche (pièce de 1 km à profil de bord d'un millimètre).
 */
const MAX_COLUMNS = 16_384;

/** Marge sur l'ordonnée d'un segment dans une colonne, en fraction de case (arrondis). */
const ROW_MARGIN = 1e-6;

/**
 * Plus grande dimension de la boîte englobante de segments.
 *
 * @param segments - Segments.
 * @returns La dimension (mm), négative sans segment.
 */
function extentOf(segments: readonly IGridSegment[]): number {
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { ax, ay, dx, dy } of segments) {
    minX = Math.min(minX, ax, ax + dx);
    maxX = Math.max(maxX, ax, ax + dx);
    minY = Math.min(minY, ay, ay + dy);
    maxY = Math.max(maxY, ay, ay + dy);
  }
  return Math.max(maxX - minX, maxY - minY);
}

/**
 * Clé d'une case de la grille. Les indices sont repliés modulo 2^15 : deux cases éloignées
 * peuvent partager une clé, ce qui ajoute des segments candidats sans fausser la distance
 * (elle est toujours calculée exactement).
 *
 * @param i - Colonne.
 * @param j - Ligne.
 * @returns La clé.
 */
function cellKey(i: number, j: number): number {
  return ((i & CELL_MASK) << 15) | (j & CELL_MASK);
}

/**
 * Écart, sur un axe, entre un point et une case voisine de la sienne.
 *
 * @param offset - Position du point dans sa case (de 0 à `size`).
 * @param step - Décalage de la case voisine (−1, 0 ou 1).
 * @param size - Côté des cases.
 * @returns L'écart (0 pour la colonne ou la ligne du point).
 */
function cellGap(offset: number, step: number, size: number): number {
  if (step < 0) return offset;
  return step > 0 ? size - offset : 0;
}

/**
 * Segment de `a` à `b`.
 *
 * @param a - Début.
 * @param b - Fin.
 * @returns Le segment.
 * @internal
 */
export function gridSegment(a: IVec2, b: IVec2): IGridSegment {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  // Un segment nul, ou si court que le carré de sa longueur n'a plus d'inverse fini, est
  // traité comme un point (paramètre 0) : sinon les projections vaudraient NaN.
  const inverse = 1 / (dx * dx + dy * dy);
  return { ax: a.x, ay: a.y, dx, dy, inverse: Number.isFinite(inverse) ? inverse : 0 };
}

/**
 * Paramètre de la projection d'un point sur la droite d'un segment, non borné : de 0 au début
 * à 1 à la fin, hors de [0, 1] au-delà des extrémités (0 pour un segment nul).
 *
 * @param x - Abscisse du point.
 * @param y - Ordonnée du point.
 * @param segment - Segment.
 * @returns Le paramètre.
 * @internal
 */
export function segmentParameter(x: number, y: number, segment: IGridSegment): number {
  const { ax, ay, dx, dy, inverse } = segment;
  return ((x - ax) * dx + (y - ay) * dy) * inverse;
}

/**
 * Carré de la distance d'un point à un segment.
 *
 * @param x - Abscisse du point.
 * @param y - Ordonnée du point.
 * @param segment - Segment.
 * @returns Le carré de la distance (mm²).
 */
function segmentDistance2(x: number, y: number, segment: IGridSegment): number {
  const t = Math.min(1, Math.max(0, segmentParameter(x, y, segment)));
  const ex = x - (segment.ax + t * segment.dx);
  const ey = y - (segment.ay + t * segment.dy);
  return ex * ex + ey * ey;
}

/**
 * Index de segments pour trouver le plus proche d'un point, à moins de `cutoff`. Les segments
 * sont rangés dans une grille de cases de côté `cutoff` au moins (chaque segment dans toutes les
 * cases qu'il traverse) : un segment à moins de `cutoff` d'un point est forcément
 * dans la case du point ou l'une de ses huit voisines. Une requête commence par sa propre case
 * et saute toute voisine plus éloignée que le meilleur segment déjà trouvé (ou que `cutoff`) :
 * près d'un bord, la plupart des cases ne sont pas parcourues.
 *
 * @typeParam T - Segments indexés, avec leurs données propres.
 * @internal
 */
export class SegmentGrid<T extends IGridSegment> {
  /**
   * Carré de la distance au segment renvoyé par le dernier appel de `nearest` : un champ
   * plutôt qu'un objet renvoyé, la requête étant faite des millions de fois par maillage.
   */
  distance2 = Infinity;
  private readonly cells = new Map<number, T[]>();
  private readonly cutoff2: number;
  private readonly size: number;

  /**
   * Indexe des segments.
   *
   * @param segments - Segments.
   * @param cutoff - Distance de recherche (mm, strictement positive).
   */
  constructor(segments: readonly T[], cutoff: number) {
    this.cutoff2 = cutoff * cutoff;
    this.size = Math.max(cutoff, extentOf(segments) / MAX_COLUMNS);
    for (const segment of segments) this.add(segment);
  }

  /**
   * Range un segment dans toutes les cases qu'il traverse, colonne par colonne : remplir sa
   * boîte englobante coûterait, pour une grande diagonale, le carré de sa longueur.
   *
   * @param segment - Segment.
   */
  private add(segment: T): void {
    const { ax, ay, dx, dy } = segment;
    const size = this.size;
    const last = Math.floor(Math.max(ax, ax + dx) / size);
    for (let i = Math.floor(Math.min(ax, ax + dx) / size); i <= last; i++) {
      // Paramètres du segment aux deux bords de la colonne (tout le segment s'il est vertical).
      const t0 = dx === 0 ? 0 : Math.min(1, Math.max(0, (i * size - ax) / dx));
      const t1 = dx === 0 ? 1 : Math.min(1, Math.max(0, ((i + 1) * size - ax) / dx));
      const low = ay + Math.min(t0 * dy, t1 * dy);
      const high = ay + Math.max(t0 * dy, t1 * dy);
      const bottom = Math.floor(low / size - ROW_MARGIN);
      const top = Math.floor(high / size + ROW_MARGIN);
      for (let j = bottom; j <= top; j++) {
        const key = cellKey(i, j);
        const bucket = this.cells.get(key);
        if (bucket) bucket.push(segment);
        else this.cells.set(key, [segment]);
      }
    }
  }

  /**
   * Segment le plus proche d'un point, à moins de `cutoff` ; le carré de sa distance est
   * rangé dans `distance2`.
   *
   * @param x - Abscisse (mm).
   * @param y - Ordonnée (mm).
   * @returns Le segment, ou `undefined` si aucun n'est à moins de `cutoff`.
   */
  nearest(x: number, y: number): T | undefined {
    const size = this.size;
    const i = Math.floor(x / size);
    const j = Math.floor(y / size);
    const fx = x - i * size;
    const fy = y - j * size;
    this.distance2 = this.cutoff2;
    let best = this.scan(x, y, cellKey(i, j), undefined);
    for (const { di, dj } of NEIGHBOURS) {
      const gx = cellGap(fx, di, size);
      const gy = cellGap(fy, dj, size);
      if (gx * gx + gy * gy < this.distance2) best = this.scan(x, y, cellKey(i + di, j + dj), best);
    }
    if (best === undefined) this.distance2 = Infinity;
    return best;
  }

  /**
   * Parcourt une case : garde le segment le plus proche, plus près que `distance2`.
   *
   * @param x - Abscisse (mm).
   * @param y - Ordonnée (mm).
   * @param key - Clé de la case.
   * @param best - Meilleur segment trouvé jusqu'ici.
   * @returns Le meilleur segment.
   */
  private scan(x: number, y: number, key: number, best: T | undefined): T | undefined {
    let nearest = best;
    for (const segment of this.cells.get(key) ?? []) {
      const distance2 = segmentDistance2(x, y, segment);
      if (distance2 < this.distance2) {
        this.distance2 = distance2;
        nearest = segment;
      }
    }
    return nearest;
  }
}
