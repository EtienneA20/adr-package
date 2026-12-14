import { EPSILON } from "../tolerances";

/**
 * Compare deux nombres à une tolérance absolue près.
 *
 * À utiliser à la place de `===` pour des coordonnées ou des longueurs calculées.
 *
 * @param a - Premier nombre.
 * @param b - Second nombre.
 * @param epsilon - Écart toléré (défaut {@link EPSILON}).
 * @returns `true` si `|a - b| ≤ epsilon`.
 * @example
 * ```ts
 * nearlyEqual(0.1 + 0.2, 0.3); // true
 * nearlyEqual(10, 10.004, 0.01); // true
 * ```
 * @since 0.1.0
 */
export function nearlyEqual(a: number, b: number, epsilon: number = EPSILON): boolean {
  return Math.abs(a - b) <= epsilon;
}
