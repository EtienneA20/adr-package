import { itemAt } from "../../assert";
import type { IVec2 } from "../../vector";

/**
 * Polyligne : suite de points, fermée ou non.
 *
 * @internal
 */
export interface IPolyline {
  /** Points (mm). */
  readonly points: readonly IVec2[];
  /** Fermée : un dernier côté relie le dernier point au premier. */
  readonly closed: boolean;
}

/** Segment prêt pour le calcul de distance. */
interface ISegment {
  /** Abscisse du début. */
  readonly ax: number;
  /** Ordonnée du début. */
  readonly ay: number;
  /** Composante x du segment. */
  readonly dx: number;
  /** Composante y du segment. */
  readonly dy: number;
  /** Inverse du carré de la longueur (0 pour un segment nul). */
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
 * Carré de la distance d'un point à un segment.
 *
 * @param x - Abscisse du point.
 * @param y - Ordonnée du point.
 * @param segment - Segment.
 * @returns Le carré de la distance (mm²).
 */
function segmentDistance2(x: number, y: number, segment: ISegment): number {
  const { ax, ay, dx, dy, inverse } = segment;
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) * inverse));
  const ex = x - (ax + t * dx);
  const ey = y - (ay + t * dy);
  return ex * ex + ey * ey;
}

/**
 * Côtés des polylignes.
 *
 * @param polylines - Polylignes.
 * @returns Les segments.
 */
function segmentsOf(polylines: readonly IPolyline[]): ISegment[] {
  return polylines.flatMap(({ points, closed }) => {
    const count = closed ? points.length : points.length - 1;
    return Array.from({ length: Math.max(0, count) }, (_, index) => {
      const a = itemAt(points, index);
      const b = itemAt(points, (index + 1) % points.length);
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const squared = dx * dx + dy * dy;
      return { ax: a.x, ay: a.y, dx, dy, inverse: squared === 0 ? 0 : 1 / squared };
    });
  });
}

/**
 * Range chaque segment dans toutes les cases que touche sa boîte englobante.
 *
 * @param segments - Segments.
 * @param size - Côté des cases (mm).
 * @returns Les segments de chaque case.
 */
function bucketSegments(segments: readonly ISegment[], size: number): Map<number, ISegment[]> {
  const cells = new Map<number, ISegment[]>();
  for (const segment of segments) {
    const { ax, ay, dx, dy } = segment;
    const [minI, maxI] = [
      Math.floor(Math.min(ax, ax + dx) / size),
      Math.floor(Math.max(ax, ax + dx) / size),
    ];
    const [minJ, maxJ] = [
      Math.floor(Math.min(ay, ay + dy) / size),
      Math.floor(Math.max(ay, ay + dy) / size),
    ];
    for (let i = minI; i <= maxI; i++) {
      for (let j = minJ; j <= maxJ; j++) {
        const key = cellKey(i, j);
        const bucket = cells.get(key);
        if (bucket) bucket.push(segment);
        else cells.set(key, [segment]);
      }
    }
  }
  return cells;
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
 * Champ de distance à des polylignes, borné : la distance exacte d'un point au segment le plus
 * proche, ou `Infinity` à `cutoff` et au-delà. Les segments sont rangés dans une grille de cases
 * de côté `cutoff` (chaque segment dans toutes les cases que touche sa boîte englobante) : un
 * segment à moins de `cutoff` d'un point est forcément dans la case du point ou l'une de ses
 * huit voisines. Une requête commence par sa propre case et saute toute voisine plus éloignée
 * que le meilleur segment déjà trouvé (ou que `cutoff`) : près d'un bord, la plupart des cases
 * ne sont pas parcourues.
 *
 * @param polylines - Polylignes (mm).
 * @param cutoff - Distance à partir de laquelle le champ vaut `Infinity` (mm, strictement positive).
 * @returns La fonction de distance.
 * @internal
 */
export function createDistanceField(
  polylines: readonly IPolyline[],
  cutoff: number,
): (x: number, y: number) => number {
  const cells = bucketSegments(segmentsOf(polylines), cutoff);
  const limit = cutoff * cutoff;
  const scan = (x: number, y: number, key: number, best: number): number => {
    let nearest = best;
    for (const segment of cells.get(key) ?? []) {
      nearest = Math.min(nearest, segmentDistance2(x, y, segment));
    }
    return nearest;
  };
  return (x, y) => {
    const i = Math.floor(x / cutoff);
    const j = Math.floor(y / cutoff);
    const fx = x - i * cutoff;
    const fy = y - j * cutoff;
    let best = scan(x, y, cellKey(i, j), limit);
    for (const { di, dj } of NEIGHBOURS) {
      const gx = cellGap(fx, di, cutoff);
      const gy = cellGap(fy, dj, cutoff);
      if (gx * gx + gy * gy < best) best = scan(x, y, cellKey(i + di, j + dj), best);
    }
    return best < limit ? Math.sqrt(best) : Infinity;
  };
}
