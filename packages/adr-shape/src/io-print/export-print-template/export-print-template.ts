import type { IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { escapeXmlAttribute, formatSvgNumber } from "../../io-shared";
import { printContent } from "../print-content";
import { printGrid } from "../print-grid";
import type { IPrintPage } from "../print-page";
import { pageLabel, printPageSvg } from "../print-page-svg";
import { printSettings } from "../print-settings";
import type { IPrintTemplate } from "../print-template";
import type { IPrintTemplateOptions } from "../print-template-options";

/** Nombre maximal de pages d'un gabarit : au-delà, l'échelle ou le papier sont sans doute faux. */
const MAX_PAGES = 400;

/**
 * Document HTML du gabarit : une feuille par page, `@page` aux dimensions du papier et sans
 * marge, pour que l'impression du navigateur à 100 % reproduise l'échelle 1:1.
 *
 * @param pages - Pages.
 * @param paper - Dimensions de la feuille (mm).
 * @param title - Titre du document.
 * @returns Le texte HTML.
 */
function templateHtml(
  pages: readonly IPrintPage[],
  paper: { width: number; height: number },
  title: string,
): string {
  const size = `${formatSvgNumber(paper.width, 3)}mm ${formatSvgNumber(paper.height, 3)}mm`;
  const [width, height] = size.split(" ");
  return [
    "<!DOCTYPE html>",
    '<html lang="fr">',
    "<head>",
    '<meta charset="utf-8">',
    `<title>${escapeXmlAttribute(title)}</title>`,
    "<style>",
    `@page { size: ${size}; margin: 0 }`,
    "html, body { margin: 0; padding: 0 }",
    `.page { width: ${String(width)}; height: ${String(height)}; overflow: hidden; break-after: page }`,
    ".page:last-child { break-after: auto }",
    ".page svg { display: block }",
    "</style>",
    "</head>",
    "<body>",
    ...pages.map(({ label, svg }) => `<div class="page" data-page="${label}">\n${svg}</div>`),
    "</body>",
    "</html>",
    "",
  ].join("\n");
}

/**
 * Crée un gabarit imprimable à l'échelle 1:1, découpé en pages à assembler.
 *
 * Les pièces sont tracées dans le repère du document (placements appliqués), avec leurs cotes.
 * Au-dessus d'elles, donc sur la première page, un carré de calibration (et le titre) permet
 * de vérifier l'échelle après impression. Chaque page imprime une tuile du dessin ; deux
 * pages voisines se recouvrent de `overlap`, où une ligne pointillée et une croix
 * d'assemblage (au même point du dessin sur les deux pages, avec le libellé de la voisine)
 * guident le collage. La bande du bas porte le libellé de la page (« B2 (5 / 6) »).
 *
 * Le document HTML s'imprime tel quel depuis un navigateur (« Imprimer », échelle 100 %) ou se
 * convertit en PDF ; chaque page existe aussi en SVG.
 *
 * @param document - Document.
 * @param options - Papier, orientation, marges, recouvrement, calibration, pièces, cotes,
 * titre et textes.
 * @returns La mise en page, les pages et le document HTML.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si une pièce demandée n'existe pas ;
 * `INVALID_ARGUMENT` pour une option invalide, un papier trop petit pour la marge, le
 * recouvrement ou le carré de calibration, ou plus de 400 pages.
 * @example
 * ```ts
 * const template = exportPrintTemplate(document, { paper: EPaperSize.A4, title: "Plaque" });
 * const url = URL.createObjectURL(new Blob([template.html], { type: "text/html" }));
 * window.open(url)?.print();
 * ```
 * @since 0.1.0
 */
export function exportPrintTemplate(
  document: IShapeDocument,
  options: IPrintTemplateOptions = {},
): IPrintTemplate {
  const settings = printSettings(options);
  const content = printContent(document, options, settings);
  const grid = printGrid(content.box, settings);
  const { paper, orientation, columns, rows } = grid;
  const count = columns * rows;
  if (count > MAX_PAGES) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Le gabarit ferait ${String(count)} pages (${String(MAX_PAGES)} au plus) : vérifier l'échelle du dessin ou choisir un papier plus grand.`,
      { name: "paper", pages: count, maxPages: MAX_PAGES },
    );
  }
  const context = { content, grid, settings };
  const pages = Array.from({ length: count }, (_, index): IPrintPage => {
    const row = Math.floor(index / columns);
    const column = index % columns;
    return { row, column, label: pageLabel(row, column), svg: printPageSvg(context, row, column) };
  });
  const html = templateHtml(pages, paper, settings.title ?? "Gabarit");
  return { paper, orientation, columns, rows, pages, html };
}
