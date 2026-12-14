import { itemAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { vec2Distance, vec2Dot, vec2Lerp, vec2Sub, type IVec2 } from "../../vector";

/**
 * Distance d'un point à un segment (à une extrémité si le segment est réduit à un point).
 *
 * @param point - Point.
 * @param a - Début du segment.
 * @param b - Fin du segment.
 * @returns La distance (mm).
 */
function distanceToSegment(point: IVec2, a: IVec2, b: IVec2): number {
  const ab = vec2Sub(b, a);
  const squared = vec2Dot(ab, ab);
  const u = squared === 0 ? 0 : Math.min(1, Math.max(0, vec2Dot(vec2Sub(point, a), ab) / squared));
  return vec2Distance(point, vec2Lerp(a, b, u));
}

/**
 * Retire d'une polyligne les points inutiles à `tolerance` près (algorithme de
 * Ramer-Douglas-Peucker) : chaque point retiré est à moins de `tolerance` de la polyligne
 * simplifiée. Les extrémités sont toujours gardées. Version itérative (pile explicite), sans
 * risque de débordement de pile sur une longue saisie.
 *
 * @param points - Polyligne.
 * @param tolerance - Écart maximal (mm), positif ou nul (0 : ne retire que les points
 *   exactement alignés).
 * @returns Les points gardés, dans l'ordre.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la tolérance est négative ou non finie.
 * @example
 * ```ts
 * simplifyPolyline([vec2(0, 0), vec2(5, 0.01), vec2(10, 0)], 0.1); // [vec2(0, 0), vec2(10, 0)]
 * ```
 * @since 0.1.0
 */
export function simplifyPolyline(points: readonly IVec2[], tolerance: number): readonly IVec2[] {
  if (!(Number.isFinite(tolerance) && tolerance >= 0)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `« tolerance » doit être un nombre positif ou nul (reçu : ${String(tolerance)}).`,
      { name: "tolerance", value: tolerance },
    );
  }
  if (points.length < 3) return [...points];
  const keep = new Set([0, points.length - 1]);
  const stack: (readonly [number, number])[] = [[0, points.length - 1]];
  for (let range = stack.pop(); range; range = stack.pop()) {
    const [first, last] = range;
    let farthest = -1;
    let distance = tolerance;
    for (let index = first + 1; index < last; index++) {
      const d = distanceToSegment(
        itemAt(points, index),
        itemAt(points, first),
        itemAt(points, last),
      );
      if (d > distance) {
        distance = d;
        farthest = index;
      }
    }
    if (farthest !== -1) {
      keep.add(farthest);
      stack.push([first, farthest], [farthest, last]);
    }
  }
  return points.filter((_, index) => keep.has(index));
}
