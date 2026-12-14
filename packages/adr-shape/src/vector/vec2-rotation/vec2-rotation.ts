import type { IVec2 } from "../vec2";

/**
 * Perpendiculaire à gauche : rotation de +90° (sens trigonométrique).
 *
 * Donne la normale à gauche d'une tangente : `vec2Perp(tangent)`.
 *
 * @param v - Vecteur.
 * @returns `{ x: -v.y, y: v.x }`.
 * @example
 * ```ts
 * vec2Perp(vec2(1, 0)); // { x: 0, y: 1 }
 * ```
 * @since 0.1.0
 */
export function vec2Perp(v: IVec2): IVec2 {
  return { x: -v.y, y: v.x };
}

/**
 * Fait tourner un vecteur, ou un point autour d'un centre.
 *
 * @param v - Vecteur ou point.
 * @param angle - Angle en radians (positif : sens trigonométrique).
 * @param origin - Centre de rotation pour un point (défaut : l'origine).
 * @returns Le vecteur ou le point tourné.
 * @example
 * ```ts
 * vec2Rotate(vec2(1, 0), Math.PI / 2); // ≈ { x: 0, y: 1 }
 * vec2Rotate(vec2(2, 1), Math.PI, vec2(1, 1)); // ≈ { x: 0, y: 1 }
 * ```
 * @since 0.1.0
 */
export function vec2Rotate(v: IVec2, angle: number, origin: IVec2 = { x: 0, y: 0 }): IVec2 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dx = v.x - origin.x;
  const dy = v.y - origin.y;
  return { x: origin.x + dx * cos - dy * sin, y: origin.y + dx * sin + dy * cos };
}
