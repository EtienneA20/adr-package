import type { IShapeDocument } from "../../document";
import { printContent } from "../print-content";
import { printGrid } from "../print-grid";
import type { IPrintLayout } from "../print-layout";
import { printSettings } from "../print-settings";
import type { IPrintTemplateOptions } from "../print-template-options";

/**
 * Mise en page d'un gabarit imprimable, sans écrire ses pages : à utiliser pour afficher le
 * nombre de pages avant l'impression.
 *
 * @param document - Document.
 * @param options - Papier, orientation, marges, pièces et cotes (voir `exportPrintTemplate`).
 * @returns La feuille orientée et la grille des pages.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si une pièce demandée n'existe pas ;
 * `INVALID_ARGUMENT` pour une option invalide ou un papier trop petit pour la marge, le
 * recouvrement ou le carré de calibration.
 * @example
 * ```ts
 * const { columns, rows, orientation } = layoutPrintTemplate(document, { paper: EPaperSize.A4 });
 * label.textContent = `${columns * rows} page(s) en ${orientation}`;
 * ```
 * @since 0.1.0
 */
export function layoutPrintTemplate(
  document: IShapeDocument,
  options: IPrintTemplateOptions = {},
): IPrintLayout {
  const settings = printSettings(options);
  const { paper, orientation, columns, rows } = printGrid(
    printContent(document, options, settings).box,
    settings,
  );
  return { paper, orientation, columns, rows };
}
