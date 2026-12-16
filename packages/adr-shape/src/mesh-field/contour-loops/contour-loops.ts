import { itemAt } from "../../assert";
import { flattenPath, type IContour, type IPath } from "../../path";
import { polygonArea } from "../../polygon";
import type { IVec2 } from "../../vector";

/** Distance sous laquelle deux points consécutifs sont confondus (mm). */
const DUPLICATE_DISTANCE = 1e-9;

/**
 * Polyligne fermée d'un tracé, sans points consécutifs confondus, dans le sens demandé.
 *
 * @param path - Tracé fermé.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @param counterClockwise - Sens voulu : trigonométrique ou horaire.
 * @returns Les points.
 * @internal
 */
export function pathLoop(path: IPath, tolerance: number, counterClockwise: boolean): IVec2[] {
  const points: IVec2[] = [];
  for (const point of flattenPath(path, { tolerance }).points) {
    const previous = points.at(-1);
    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) > DUPLICATE_DISTANCE) {
      points.push(point);
    }
  }
  const first = itemAt(points, 0);
  const last = itemAt(points, -1);
  if (points.length > 1 && Math.hypot(first.x - last.x, first.y - last.y) <= DUPLICATE_DISTANCE) {
    points.pop();
  }
  return polygonArea(points) > 0 === counterClockwise ? points : points.reverse();
}

/**
 * Boucles d'un contour prêtes à trianguler : l'extérieur dans le sens trigonométrique, puis
 * chaque trou dans le sens horaire (le solide reste à gauche de chaque boucle).
 *
 * @param contour - Contour.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @returns Les boucles.
 * @internal
 */
export function contourLoops(contour: IContour, tolerance: number): IVec2[][] {
  return [
    pathLoop(contour.outer, tolerance, true),
    ...contour.holes.map((hole) => pathLoop(hole, tolerance, false)),
  ];
}
