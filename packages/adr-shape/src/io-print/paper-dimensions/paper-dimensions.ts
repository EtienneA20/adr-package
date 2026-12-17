/**
 * Dimensions d'une feuille (mm) : un format libre, ou le format retenu par la mise en page
 * (orientée).
 *
 * @example
 * ```ts
 * const tabloid: IPaperDimensions = { width: 279.4, height: 431.8 };
 * ```
 * @since 0.1.0
 */
export interface IPaperDimensions {
  /** Largeur (mm). */
  readonly width: number;
  /** Hauteur (mm). */
  readonly height: number;
}
