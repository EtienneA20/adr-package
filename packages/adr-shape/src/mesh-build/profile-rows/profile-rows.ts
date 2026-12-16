import { itemAt, numberAt } from "../../assert";
import { insertPoint, recoverSegment, type TriangleMesh } from "../../mesh-triangulate";
import type { IVec2 } from "../../vector";
import type { ITreatmentField } from "../height-field";
import type { IProfileShape } from "../profile-shape";

/** Distance (mm) sous laquelle un sommet du pourtour est sur un bord traité. */
const ON_EDGE = 1e-6;

/** Rangée à poser : distance au bord et traitement qui la demande. */
interface IRow {
  /** Traitement. */
  readonly treatment: ITreatmentField;
  /** Distance au bord (mm). */
  readonly distance: number;
}

/**
 * Distances des rangées d'un profil : ses ruptures de pente, sa portée, et entre elles assez
 * de rangées pour que la profondeur, interpolée linéairement d'une rangée à l'autre, reste à
 * la tolérance près (subdivision récursive au milieu, jamais plus fine que la tolérance).
 *
 * @param shape - Profil évalué.
 * @param tolerance - Tolérance (mm).
 * @returns Les distances, croissantes et strictement positives.
 * @internal
 */
export function rowDistances(shape: IProfileShape, tolerance: number): number[] {
  const rows: number[] = [];
  const subdivide = (from: number, to: number): void => {
    if (to - from <= 2 * tolerance) return;
    const middle = (from + to) / 2;
    const linear = (shape.depth(from) + shape.depth(to)) / 2;
    if (Math.abs(shape.depth(middle) - linear) <= tolerance) return;
    subdivide(from, middle);
    rows.push(middle);
    subdivide(middle, to);
  };
  const breaks = [...new Set([0, ...shape.creases, shape.reach])].sort((a, b) => a - b);
  for (let index = 1; index < breaks.length; index++) {
    subdivide(numberAt(breaks, index - 1), numberAt(breaks, index));
    rows.push(numberAt(breaks, index));
  }
  return rows;
}

/**
 * Normale unitaire à gauche d'un côté (vers la matière, le pourtour la laissant à gauche).
 *
 * @param from - Début.
 * @param to - Fin.
 * @returns La normale.
 */
function leftNormal(from: IVec2, to: IVec2): IVec2 {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
}

/**
 * Directions (non unitaires) des points d'une rangée autour d'un sommet du pourtour, pour une
 * distance 1 : la bissectrice allongée à un coin saillant (le point reste à la distance voulue
 * des deux côtés), un arc de cercle à un coin rentrant (le lieu des points à cette distance
 * contourne le sommet), découpé à la tolérance près.
 *
 * @param previous - Normale du côté qui arrive.
 * @param next - Normale du côté qui part.
 * @param distance - Distance de la rangée (mm).
 * @param tolerance - Tolérance (mm).
 * @returns Les directions.
 */
function rowDirections(previous: IVec2, next: IVec2, distance: number, tolerance: number): IVec2[] {
  const turn = previous.x * next.y - previous.y * next.x;
  const angle = Math.atan2(turn, previous.x * next.x + previous.y * next.y);
  if (angle >= 0) {
    // Coin saillant : la bissectrice, allongée de 1 / cos(demi-angle).
    const half = Math.hypot(previous.x + next.x, previous.y + next.y);
    const cosine = half / 2;
    return [{ x: (previous.x + next.x) / half / cosine, y: (previous.y + next.y) / half / cosine }];
  }
  const step = 2 * Math.acos(Math.max(0, 1 - tolerance / distance));
  const count = Math.ceil(-angle / step);
  return Array.from({ length: count + 1 }, (_, index) => {
    const phi = (angle * index) / count;
    return {
      x: previous.x * Math.cos(phi) - previous.y * Math.sin(phi),
      y: previous.x * Math.sin(phi) + previous.y * Math.cos(phi),
    };
  });
}

/** Sommet du pourtour où poser des rangées. */
interface IRowCorner {
  /** Sommet. */
  readonly vertex: number;
  /** Position. */
  readonly point: IVec2;
  /** Normale du côté qui arrive. */
  readonly previous: IVec2;
  /** Normale du côté qui part. */
  readonly next: IVec2;
}

/**
 * Vrai si la bissectrice d'un coin saillant porte un pli à suivre. La profondeur y dépend de
 * la plus petite des distances aux deux côtés : la surface y forme une arête, que des
 * triangles posés en travers arrondiraient. Sur un triangle de taille h, l'écart vaut au plus
 * la variation de profondeur fois sin(θ/2) (θ : angle entre les normales des côtés, |n₁ − n₂|
 * = 2 sin(θ/2)) ; la profondeur au bord le borne. En deçà de la tolérance (coins à peine
 * marqués d'un tracé courbe aplati), le pli est laissé aux triangles.
 *
 * @param corner - Sommet et normales.
 * @param rows - Rangées.
 * @param tolerance - Tolérance (mm).
 * @returns `true` s'il faut suivre la bissectrice.
 */
function needsCrease(corner: IRowCorner, rows: readonly IRow[], tolerance: number): boolean {
  const { previous, next } = corner;
  if (previous.x * next.y - previous.y * next.x <= 0) return false;
  const sinHalf = Math.sqrt(Math.max(0, (1 - (previous.x * next.x + previous.y * next.y)) / 2));
  return rows.some(({ treatment }) => treatment.shape.depth(0) * sinHalf > tolerance);
}

/**
 * Fait de la bissectrice d'un coin saillant une chaîne d'arêtes contraintes, du coin à la
 * plus lointaine de ses rangées : le pli de la surface y reste net.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param vertex - Sommet du coin.
 * @param chain - Sommets posés sur la bissectrice et leur distance au bord.
 * @param tolerance - Tolérance (mm), aussi plus courte arête de la chaîne.
 */
function followBisector(
  mesh: TriangleMesh,
  vertex: number,
  chain: readonly { readonly vertex: number; readonly distance: number }[],
  tolerance: number,
): void {
  const ordered = [
    vertex,
    ...[...chain].sort((a, b) => a.distance - b.distance).map((item) => item.vertex),
  ];
  for (let index = 1; index < ordered.length; index++) {
    recoverSegment(mesh, numberAt(ordered, index - 1), numberAt(ordered, index), tolerance);
  }
}

/**
 * Pose les rangées voulues autour d'un sommet du pourtour. Un point est écarté s'il n'est pas
 * à la distance voulue du bord traité (décalages qui se croisent, dans un creux ou une partie
 * étroite), hors d'atteinte depuis le bord ou trop proche d'un sommet existant. À un coin
 * saillant marqué, la bissectrice devient une chaîne d'arêtes (voir `needsCrease`).
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param corner - Sommet et normales.
 * @param rows - Rangées.
 * @param tolerance - Tolérance (mm), aussi distance minimale entre deux sommets.
 */
function insertRowsAt(
  mesh: TriangleMesh,
  corner: IRowCorner,
  rows: readonly IRow[],
  tolerance: number,
): void {
  const { vertex, point, previous, next } = corner;
  const chain: { vertex: number; distance: number }[] = [];
  for (const { treatment, distance } of rows) {
    const directions = rowDirections(previous, next, distance, tolerance);
    for (const direction of directions) {
      const target = { x: point.x + direction.x * distance, y: point.y + direction.y * distance };
      if (!(Math.abs(treatment.distance(target.x, target.y) - distance) <= tolerance)) continue;
      const start = mesh.requireOwner(vertex, mesh.nextOnBoundary(vertex));
      const inserted = insertPoint(mesh, target, start, tolerance);
      if (inserted !== undefined && directions.length === 1)
        chain.push({ vertex: inserted, distance });
    }
  }
  if (needsCrease(corner, rows, tolerance)) followBisector(mesh, vertex, chain, tolerance);
}

/**
 * Sommets d'une boucle du pourtour, dans l'ordre (matière à gauche).
 *
 * @param mesh - Triangulation.
 * @param start - Premier sommet.
 * @returns Les sommets.
 */
function boundaryLoop(mesh: TriangleMesh, start: number): number[] {
  const loop = [start];
  for (
    let vertex = mesh.nextOnBoundary(start);
    vertex !== start;
    vertex = mesh.nextOnBoundary(vertex)
  ) {
    loop.push(vertex);
  }
  return loop;
}

/**
 * Pose les rangées des profils le long des bords traités : pour chaque sommet du pourtour qui
 * est sur un bord traité, un point à chaque distance de rangée, du côté de la matière. Comme
 * un modeleur pour un congé, la triangulation suit ainsi le profil par des bandes de triangles
 * allongés le long du bord (le profil ne varie que perpendiculairement au bord) au lieu de
 * petits triangles réguliers : trois à quatre fois moins de triangles pour la même tolérance.
 *
 * @param mesh - Triangulation du contour, modifiée en place.
 * @param loopStarts - Premier sommet de chaque boucle du pourtour.
 * @param treatments - Traitements.
 * @param tolerance - Tolérance (mm).
 * @internal
 */
export function insertProfileRows(
  mesh: TriangleMesh,
  loopStarts: readonly number[],
  treatments: readonly ITreatmentField[],
  tolerance: number,
): void {
  const rowsOf = treatments.map((treatment) =>
    rowDistances(treatment.shape, tolerance).map((distance) => ({ treatment, distance })),
  );
  const pointOf = (vertex: number): IVec2 => ({
    x: numberAt(mesh.xs, vertex),
    y: numberAt(mesh.ys, vertex),
  });
  for (const start of loopStarts) {
    const loop = boundaryLoop(mesh, start);
    loop.forEach((vertex, index) => {
      const point = pointOf(vertex);
      const rows = treatments.flatMap((treatment, k) =>
        treatment.distance(point.x, point.y) <= ON_EDGE ? itemAt(rowsOf, k) : [],
      );
      if (rows.length === 0) return;
      const before = pointOf(numberAt(loop, (index + loop.length - 1) % loop.length));
      const after = pointOf(numberAt(loop, (index + 1) % loop.length));
      const corner = {
        vertex,
        point,
        previous: leftNormal(before, point),
        next: leftNormal(point, after),
      };
      insertRowsAt(mesh, corner, rows, tolerance);
    });
  }
}
