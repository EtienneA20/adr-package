/**
 * Interpolation entre les sections d'un loft : linéaire (arêtes vives aux sections) ou lissée
 * (spline de Catmull-Rom centripète, qui passe par chaque section sans boucle parasite).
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
  /** Lissée (Catmull-Rom centripète). */
  SMOOTH: "smooth",
} as const;

/** Valeur possible de {@link ESectionInterpolation}. */
export type ESectionInterpolation =
  (typeof ESectionInterpolation)[keyof typeof ESectionInterpolation];
