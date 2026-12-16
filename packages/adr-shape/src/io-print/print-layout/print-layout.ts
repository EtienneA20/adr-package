import type { IPaperDimensions } from "../paper-dimensions";
import type { EPaperOrientation } from "../paper-orientation";

/**
 * Mise en page d'un gabarit imprimable : feuille orientée et grille des pages.
 *
 * @example
 * ```ts
 * const { columns, rows } = layoutPrintTemplate(document);
 * console.log(`${columns * rows} pages`);
 * ```
 * @since 0.1.0
 */
export interface IPrintLayout {
  /** Dimensions de la feuille, orientée (mm). */
  readonly paper: IPaperDimensions;
  /** Orientation retenue. */
  readonly orientation: typeof EPaperOrientation.PORTRAIT | typeof EPaperOrientation.LANDSCAPE;
  /** Nombre de colonnes de pages. */
  readonly columns: number;
  /** Nombre de rangées de pages. */
  readonly rows: number;
}
