import { EPSILON } from "../../units";
import type { IVec2 } from "../vec2";

/**
 * Longueur (norme euclidienne) d'un vecteur.
 *
 * @param v - Vecteur.
 * @returns `√(x² + y²)`, sans dépassement de capacité (`Math.hypot`).
 * @example
 * ```ts
 * vec2Length(vec2(3, 4)); // 5
 * ```
 * @since 0.1.0
 */
export function vec2Length(v: IVec2): number {
  return Math.hypot(v.x, v.y);
}

/**
 * Distance entre deux points.
 *
 * @param a - Premier point.
 * @param b - Second point.
 * @returns La distance euclidienne, en millimètres.
 * @example
 * ```ts
 * vec2Distance(vec2(0, 0), vec2(3, 4)); // 5
 * ```
 * @since 0.1.0
 */
export function vec2Distance(a: IVec2, b: IVec2): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Vecteur unitaire de même direction.
 *
 * Un vecteur plus court que {@link EPSILON} n'a pas de direction fiable : le résultat est
 * alors le vecteur nul, jamais `NaN`.
 *
 * @param v - Vecteur.
 * @returns Le vecteur de longueur 1, ou `{ x: 0, y: 0 }` pour un vecteur (quasi) nul.
 * @example
 * ```ts
 * vec2Normalize(vec2(0, 5)); // { x: 0, y: 1 }
 * vec2Normalize(vec2(0, 0)); // { x: 0, y: 0 }
 * ```
 * @since 0.1.0
 */
export function vec2Normalize(v: IVec2): IVec2 {
  const length = Math.hypot(v.x, v.y);
  if (length < EPSILON) return { x: 0, y: 0 };
  return { x: v.x / length, y: v.y / length };
}

/**
 * Angle polaire d'un vecteur, mesuré depuis l'axe des x dans le sens trigonométrique.
 *
 * @param v - Vecteur.
 * @returns L'angle en radians, dans ]-π, π] (0 pour le vecteur nul).
 * @example
 * ```ts
 * vec2Angle(vec2(0, 1)); // Math.PI / 2
 * vec2Angle(vec2(-1, 0)); // Math.PI
 * ```
 * @since 0.1.0
 */
export function vec2Angle(v: IVec2): number {
  const angle = Math.atan2(v.y, v.x);
  // atan2(-0, x < 0) vaut -π : on ramène l'intervalle à ]-π, π].
  return angle === -Math.PI ? Math.PI : angle;
}
