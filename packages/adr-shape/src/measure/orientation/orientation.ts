/**
 * Sens de parcours d'un tracé fermé, déduit du signe de son aire.
 *
 * @example
 * ```ts
 * if (pathOrientation(hole) === EOrientation.COUNTERCLOCKWISE) hole = reversePath(hole);
 * ```
 * @since 0.1.0
 */
export const EOrientation = {
  /** Sens trigonométrique (aire signée positive, repère y vers le haut). */
  COUNTERCLOCKWISE: "counterclockwise",
  /** Sens horaire (aire signée négative). */
  CLOCKWISE: "clockwise",
  /** Aire nulle à `EPSILON` près : sens indéterminé. */
  DEGENERATE: "degenerate",
} as const;

/** Valeur possible de {@link EOrientation}. */
export type EOrientation = (typeof EOrientation)[keyof typeof EOrientation];
