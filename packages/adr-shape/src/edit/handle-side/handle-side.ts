/**
 * Poignée d'une ancre : entrante (vers l'ancre précédente) ou sortante (vers la suivante).
 *
 * @example
 * ```ts
 * setHandle(path, "a2", EHandleSide.OUT, vec2(5, 0));
 * ```
 * @since 0.1.0
 */
export const EHandleSide = {
  /** Poignée entrante (`handleIn`). */
  IN: "in",
  /** Poignée sortante (`handleOut`). */
  OUT: "out",
} as const;

/** Valeur possible de {@link EHandleSide}. */
export type EHandleSide = (typeof EHandleSide)[keyof typeof EHandleSide];
