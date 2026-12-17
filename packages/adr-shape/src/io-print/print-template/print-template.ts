import type { IPrintLayout } from "../print-layout";
import type { IPrintPage } from "../print-page";

/**
 * Gabarit imprimable : mise en page, pages SVG et document HTML prêt à imprimer.
 *
 * @example
 * ```ts
 * const { html } = exportPrintTemplate(document);
 * const view = window.open(URL.createObjectURL(new Blob([html], { type: "text/html" })));
 * view?.print();
 * ```
 * @since 0.1.0
 */
export interface IPrintTemplate extends IPrintLayout {
  /** Pages, rangée par rangée de haut en bas, de gauche à droite. */
  readonly pages: readonly IPrintPage[];
  /** Document HTML : une feuille par page (`@page` aux dimensions du papier, sans marge). */
  readonly html: string;
}
