import type { IVec2 } from "../vec2";

/**
 * Additionne deux vecteurs (ou translate un point d'un vecteur).
 *
 * @param a - Premier vecteur.
 * @param b - Second vecteur.
 * @returns `a + b`.
 * @example
 * ```ts
 * vec2Add(vec2(1, 2), vec2(10, 20)); // { x: 11, y: 22 }
 * ```
 * @since 0.1.0
 */
export function vec2Add(a: IVec2, b: IVec2): IVec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

/**
 * Soustrait deux vecteurs (vecteur allant de `b` à `a`).
 *
 * @param a - Vecteur dont on soustrait.
 * @param b - Vecteur soustrait.
 * @returns `a - b`.
 * @example
 * ```ts
 * vec2Sub(vec2(5, 5), vec2(2, 1)); // { x: 3, y: 4 }
 * ```
 * @since 0.1.0
 */
export function vec2Sub(a: IVec2, b: IVec2): IVec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

/**
 * Multiplie un vecteur par un nombre.
 *
 * @param v - Vecteur.
 * @param factor - Facteur.
 * @returns `v × factor`.
 * @example
 * ```ts
 * vec2Scale(vec2(1, -2), 3); // { x: 3, y: -6 }
 * ```
 * @since 0.1.0
 */
export function vec2Scale(v: IVec2, factor: number): IVec2 {
  return { x: v.x * factor, y: v.y * factor };
}

/**
 * Interpolation linéaire entre deux points.
 *
 * @param a - Point pour `t = 0`.
 * @param b - Point pour `t = 1`.
 * @param t - Paramètre (non borné : extrapole hors de [0, 1]).
 * @returns `a + (b - a) × t`.
 * @example
 * ```ts
 * vec2Lerp(vec2(0, 0), vec2(10, 20), 0.5); // { x: 5, y: 10 }
 * ```
 * @since 0.1.0
 */
export function vec2Lerp(a: IVec2, b: IVec2, t: number): IVec2 {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
