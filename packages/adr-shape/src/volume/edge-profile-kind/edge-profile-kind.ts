/**
 * Préréglages de profil de bord : comment la matière est retirée en s'approchant du bord.
 *
 * - `FLAT` : pente plate, de l'épaisseur pleine à l'épaisseur au bord ;
 * - `BEVEL` : chanfrein d'une largeur et d'une hauteur données ;
 * - `CONCAVE` : creux en arc de cercle (rayon donné) ;
 * - `CONVEX` : bombé en arc de cercle ;
 * - `ROUNDED` : arrondi en quart de cercle ;
 * - `CUSTOM` : courbe fournie par l'application.
 *
 * @example
 * ```ts
 * const profile: EdgeProfile = { kind: EEdgeProfileKind.ROUNDED, radius: 3 };
 * ```
 * @since 0.1.0
 */
export const EEdgeProfileKind = {
  /** Pente plate. */
  FLAT: "flat",
  /** Chanfrein. */
  BEVEL: "bevel",
  /** Creux. */
  CONCAVE: "concave",
  /** Bombé. */
  CONVEX: "convex",
  /** Arrondi. */
  ROUNDED: "rounded",
  /** Courbe personnalisée. */
  CUSTOM: "custom",
} as const;

/** Valeur possible de {@link EEdgeProfileKind}. */
export type EEdgeProfileKind = (typeof EEdgeProfileKind)[keyof typeof EEdgeProfileKind];
