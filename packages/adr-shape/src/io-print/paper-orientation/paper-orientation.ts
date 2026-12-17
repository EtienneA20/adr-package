/**
 * Orientation des pages d'un gabarit imprimable.
 *
 * @example
 * ```ts
 * exportPrintTemplate(document, { orientation: EPaperOrientation.LANDSCAPE });
 * ```
 * @since 0.1.0
 */
export const EPaperOrientation = {
  /** Portrait : côté court en largeur. */
  PORTRAIT: "portrait",
  /** Paysage : côté long en largeur. */
  LANDSCAPE: "landscape",
  /** Celle qui demande le moins de pages (portrait à égalité). */
  AUTO: "auto",
} as const;

/** Valeur possible de {@link EPaperOrientation}. */
export type EPaperOrientation = (typeof EPaperOrientation)[keyof typeof EPaperOrientation];
