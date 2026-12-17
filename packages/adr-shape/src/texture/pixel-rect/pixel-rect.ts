/**
 * Rectangle de pixels : coin supérieur gauche et taille, en pixels entiers.
 *
 * @example
 * ```ts
 * const sample: IPixelRect = { x: 100, y: 50, width: 512, height: 512 };
 * ```
 * @since 0.1.0
 */
export interface IPixelRect {
  /** Colonne du coin supérieur gauche. */
  readonly x: number;
  /** Rangée du coin supérieur gauche. */
  readonly y: number;
  /** Largeur (pixels). */
  readonly width: number;
  /** Hauteur (pixels). */
  readonly height: number;
}
