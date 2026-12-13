/**
 * Forme des coins saillants d'un contour décalé.
 *
 * @example
 * ```ts
 * offsetContour(contour, 2, { join: EOffsetJoin.MITER, miterLimit: 3 });
 * ```
 * @since 0.1.0
 */
export const EOffsetJoin = {
  /** Arc de cercle de rayon `|distance|` : distance constante au contour d'origine. */
  ROUND: "round",
  /** Prolongement des deux côtés jusqu'à leur intersection (biseau au-delà de la limite). */
  MITER: "miter",
  /** Segment droit entre les deux côtés décalés. */
  BEVEL: "bevel",
} as const;

/** Valeur possible de {@link EOffsetJoin}. */
export type EOffsetJoin = (typeof EOffsetJoin)[keyof typeof EOffsetJoin];
