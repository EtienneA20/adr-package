import type { IPaperDimensions } from "../paper-dimensions";
import type { EPaperOrientation } from "../paper-orientation";
import type { EPaperSize } from "../paper-size";
import type { IPrintTemplateTexts } from "../print-template-texts";

/**
 * Options de `layoutPrintTemplate` et `exportPrintTemplate`.
 *
 * @example
 * ```ts
 * const options: IPrintTemplateOptions = { paper: EPaperSize.A4, overlap: 15, title: "Plaque" };
 * ```
 * @since 0.1.0
 */
export interface IPrintTemplateOptions {
  /** Format du papier (défaut A4). */
  readonly paper?: EPaperSize | IPaperDimensions;
  /** Orientation (défaut `AUTO` : le moins de pages). */
  readonly orientation?: EPaperOrientation;
  /** Marge non imprimable de chaque bord (mm, défaut 10). */
  readonly margin?: number;
  /** Recouvrement entre pages voisines, où sont les repères d'assemblage (mm, défaut 10). */
  readonly overlap?: number;
  /** Côté du carré de calibration (mm, défaut 50). */
  readonly calibrationSize?: number;
  /** Pièces imprimées (défaut : toutes). */
  readonly partIds?: readonly string[];
  /** Imprimer les cotes des pièces imprimées (défaut `true`). */
  readonly dimensions?: boolean;
  /** Titre, imprimé à côté du carré de calibration. */
  readonly title?: string;
  /** Textes imprimés (français par défaut). */
  readonly texts?: Partial<IPrintTemplateTexts>;
}
