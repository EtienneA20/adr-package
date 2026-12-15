/**
 * Interpolation entre les sections d'un loft : linéaire (arêtes vives aux sections) ou lissée
 * (spline d'Hermite à tangentes de Catmull-Rom, qui passe par chaque section sans y faire de
 * pli).
 *
 * @example
 * ```ts
 * createLoft(axis, sections, ESectionInterpolation.SMOOTH);
 * ```
 * @since 0.1.0
 */
export const ESectionInterpolation = {
  /** Linéaire entre deux sections voisines. */
  LINEAR: "linear",
  /** Lissée (spline d'Hermite à tangentes de Catmull-Rom). */
  SMOOTH: "smooth",
} as const;

/** Valeur possible de {@link ESectionInterpolation}. */
export type ESectionInterpolation =
  (typeof ESectionInterpolation)[keyof typeof ESectionInterpolation];
