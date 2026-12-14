import type { IVec2 } from "../vec2";

/**
 * Produit scalaire.
 *
 * @param a - Premier vecteur.
 * @param b - Second vecteur.
 * @returns `a.x × b.x + a.y × b.y` (0 si les vecteurs sont perpendiculaires).
 * @example
 * ```ts
 * vec2Dot(vec2(1, 0), vec2(0, 1)); // 0
 * ```
 * @since 0.1.0
 */
export function vec2Dot(a: IVec2, b: IVec2): number {
  return a.x * b.x + a.y * b.y;
}

/**
 * Produit vectoriel 2D (composante z du produit vectoriel 3D).
 *
 * Son signe donne le sens de rotation : positif si `b` est à gauche de `a` (sens
 * trigonométrique), négatif s'il est à droite, nul s'ils sont colinéaires.
 *
 * @param a - Premier vecteur.
 * @param b - Second vecteur.
 * @returns `a.x × b.y − a.y × b.x`.
 * @example
 * ```ts
 * vec2Cross(vec2(1, 0), vec2(0, 1)); // 1 (b est à gauche de a)
 * ```
 * @since 0.1.0
 */
export function vec2Cross(a: IVec2, b: IVec2): number {
  return a.x * b.y - a.y * b.x;
}
