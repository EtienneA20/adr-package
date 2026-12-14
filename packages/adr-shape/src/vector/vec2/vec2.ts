import { EPSILON } from "../../units";

/**
 * Vecteur ou point 2D, en millimètres, dans le repère mathématique (y vers le haut).
 *
 * Objet simple en lecture seule : les opérations `vec2…` en renvoient toujours un nouveau.
 *
 * @example
 * ```ts
 * const origin: IVec2 = { x: 0, y: 0 };
 * ```
 * @since 0.1.0
 */
export interface IVec2 {
  /** Abscisse (mm). */
  readonly x: number;
  /** Ordonnée (mm), vers le haut. */
  readonly y: number;
}

/**
 * Crée un vecteur.
 *
 * @param x - Abscisse (mm).
 * @param y - Ordonnée (mm).
 * @returns Le vecteur `{ x, y }`.
 * @example
 * ```ts
 * vec2(10, 20); // { x: 10, y: 20 }
 * ```
 * @since 0.1.0
 */
export function vec2(x: number, y: number): IVec2 {
  return { x, y };
}

/**
 * Compare deux vecteurs composante par composante à une tolérance près.
 *
 * @param a - Premier vecteur.
 * @param b - Second vecteur.
 * @param epsilon - Écart toléré par composante (défaut {@link EPSILON}).
 * @returns `true` si les deux composantes diffèrent d'au plus `epsilon`.
 * @example
 * ```ts
 * vec2Equals(vec2(0.1 + 0.2, 0), vec2(0.3, 0)); // true
 * ```
 * @since 0.1.0
 */
export function vec2Equals(a: IVec2, b: IVec2, epsilon: number = EPSILON): boolean {
  return Math.abs(a.x - b.x) <= epsilon && Math.abs(a.y - b.y) <= epsilon;
}
