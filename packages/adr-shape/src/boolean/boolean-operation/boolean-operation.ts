/**
 * Opérations de `combineContours` et de `combineSelectionCommand`.
 *
 * @example
 * ```ts
 * combineContours(plate, slot, EBooleanOperation.SUBTRACT);
 * ```
 * @since 0.2.0
 */
export const EBooleanOperation = {
  /** Réunit les deux formes. */
  UNION: "union",
  /** Retire la seconde forme de la première. */
  SUBTRACT: "subtract",
  /** Garde la partie commune. */
  INTERSECT: "intersect",
} as const;

/** Valeur possible de {@link EBooleanOperation}. */
export type EBooleanOperation = (typeof EBooleanOperation)[keyof typeof EBooleanOperation];
