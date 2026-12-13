/**
 * Axe du repère, pour une dimension (largeur selon x, hauteur selon y).
 *
 * @example
 * ```ts
 * scaleToSize(contour, { axis: EAxis.X, size: 210 });
 * ```
 * @since 0.1.0
 */
export const EAxis = {
  /** Axe des abscisses (largeur). */
  X: "x",
  /** Axe des ordonnées (hauteur). */
  Y: "y",
} as const;

/** Valeur possible de {@link EAxis}. */
export type EAxis = (typeof EAxis)[keyof typeof EAxis];
