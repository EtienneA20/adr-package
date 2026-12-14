import { EPSILON } from "../../units";
import { type IVec2, vec2Cross, vec2Distance, vec2Dot, vec2Sub } from "../../vector";
import type { ICubicBezier } from "../cubic-bezier";

/**
 * Indique si un point de contrôle reste sur la corde [p0, p3].
 *
 * @param point - Point de contrôle.
 * @param curve - Segment.
 * @param length - Longueur de la corde (non nulle).
 * @param epsilon - Écart toléré (mm).
 * @returns `true` si le point est à moins de `epsilon` du segment [p0, p3].
 */
function isOnChord(point: IVec2, curve: ICubicBezier, length: number, epsilon: number): boolean {
  const chord = vec2Sub(curve.p3, curve.p0);
  const offset = vec2Sub(point, curve.p0);
  const across = Math.abs(vec2Cross(chord, offset)) / length;
  const along = vec2Dot(chord, offset) / length;
  return across <= epsilon && along >= -epsilon && along <= length + epsilon;
}

/**
 * Indique si un segment est droit : sa forme est exactement la corde [p0, p3].
 *
 * Vrai quand les deux points de contrôle sont sur la corde, entre ses extrémités (une
 * poignée nulle en est le cas le plus courant). Un segment droit s'aplatit en deux points et
 * s'exporte comme une ligne.
 *
 * @param curve - Segment.
 * @param epsilon - Écart toléré (défaut {@link EPSILON}).
 * @returns `true` si le segment est droit à `epsilon` près.
 * @example
 * ```ts
 * isBezierLinear({ p0: vec2(0, 0), p1: vec2(0, 0), p2: vec2(10, 0), p3: vec2(10, 0) }); // true
 * ```
 * @since 0.1.0
 */
export function isBezierLinear(curve: ICubicBezier, epsilon: number = EPSILON): boolean {
  const length = vec2Distance(curve.p0, curve.p3);
  if (length <= epsilon) {
    return (
      vec2Distance(curve.p1, curve.p0) <= epsilon && vec2Distance(curve.p2, curve.p0) <= epsilon
    );
  }
  return isOnChord(curve.p1, curve, length, epsilon) && isOnChord(curve.p2, curve, length, epsilon);
}
