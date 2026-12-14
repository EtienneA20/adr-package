/**
 * Types d'élément sélectionnable dans l'éditeur, du plus grossier au plus fin.
 *
 * @example
 * ```ts
 * const item: SelectionItem = { kind: ESelectionKind.PART, partId: "a" };
 * ```
 * @since 0.1.0
 */
export const ESelectionKind = {
  /** Pièce entière. */
  PART: "part",
  /** Ancre d'une pièce. */
  ANCHOR: "anchor",
  /** Poignée d'une ancre. */
  HANDLE: "handle",
  /** Segment qui part d'une ancre. */
  SEGMENT: "segment",
} as const;

/** Valeur possible de {@link ESelectionKind}. */
export type ESelectionKind = (typeof ESelectionKind)[keyof typeof ESelectionKind];
