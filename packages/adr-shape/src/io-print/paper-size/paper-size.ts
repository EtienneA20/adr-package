/**
 * Format de papier normalisé d'un gabarit imprimable (`exportPrintTemplate`). Un format libre
 * se donne par ses dimensions (`IPaperDimensions`).
 *
 * @example
 * ```ts
 * exportPrintTemplate(document, { paper: EPaperSize.A3 });
 * ```
 * @since 0.1.0
 */
export const EPaperSize = {
  /** A4 : 210 × 297 mm. */
  A4: "a4",
  /** A3 : 297 × 420 mm. */
  A3: "a3",
  /** Lettre US : 8,5 × 11 pouces (215,9 × 279,4 mm). */
  LETTER: "letter",
  /** Légal US : 8,5 × 14 pouces (215,9 × 355,6 mm). */
  LEGAL: "legal",
} as const;

/** Valeur possible de {@link EPaperSize}. */
export type EPaperSize = (typeof EPaperSize)[keyof typeof EPaperSize];
