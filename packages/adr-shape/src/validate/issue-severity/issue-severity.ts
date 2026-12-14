/**
 * Gravité d'un problème de validation : une erreur rend le contour inutilisable (export,
 * volume) ; un avertissement est toléré et souvent corrigible automatiquement.
 *
 * @example
 * ```ts
 * const blocking = issues.some((issue) => issue.severity === EIssueSeverity.ERROR);
 * ```
 * @since 0.1.0
 */
export const EIssueSeverity = {
  /** Problème bloquant. */
  ERROR: "error",
  /** Problème toléré (orientation, segment court, origine d'arc incohérente). */
  WARNING: "warning",
} as const;

/** Valeur possible de {@link EIssueSeverity}. */
export type EIssueSeverity = (typeof EIssueSeverity)[keyof typeof EIssueSeverity];
