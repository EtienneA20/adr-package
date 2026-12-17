import {
  escapeXmlAttribute,
  formatSvgNumber,
  svgContourPathData,
  svgDimensionGroup,
} from "../../io-shared";
import { vec2, type IVec2 } from "../../vector";
import type { IPrintContent } from "../print-content";
import { rowLetters, type IPrintGrid } from "../print-grid";
import {
  fillPrintText,
  PRINT_FONT_SIZE,
  PRINT_FOOTER_HEIGHT,
  type IPrintSettings,
} from "../print-settings";

/** Décimales des coordonnées (le micromètre). */
const DECIMALS = 3;

/** Épaisseur du trait des pièces et du carré de calibration (mm). */
const PART_STROKE = 0.3;

/** Épaisseur des traits fins : cotes, cadre, repères (mm). */
const THIN_STROKE = 0.15;

/** Demi-longueur d'une croix d'assemblage (mm). */
const CROSS_HALF = 3;

/** Taille du libellé d'une page voisine, à côté de sa croix (mm). */
const MARK_FONT_SIZE = 2.5;

/**
 * Données d'une page : contenu, grille, réglages et nombre de pages.
 *
 * @internal
 */
export interface IPrintPageContext {
  readonly content: IPrintContent;
  readonly grid: IPrintGrid;
  readonly settings: IPrintSettings;
}

/**
 * Libellé d'une page : lettres de la rangée et numéro de la colonne.
 *
 * @param row - Rangée (0 en haut).
 * @param column - Colonne (0 à gauche).
 * @returns Le libellé (« A1 »).
 * @internal
 */
export function pageLabel(row: number, column: number): string {
  return `${rowLetters(row)}${String(column + 1)}`;
}

/**
 * Écrit un nombre.
 *
 * @param value - Nombre.
 * @returns Le texte.
 */
function n(value: number): string {
  return formatSvgNumber(value, DECIMALS);
}

/**
 * Élément texte, contenu échappé.
 *
 * @param point - Départ de la ligne de base (repère de la page).
 * @param text - Texte.
 * @param size - Taille (mm).
 * @returns L'élément.
 */
function textElement(point: IVec2, text: string, size: number): string {
  return `  <text x="${n(point.x)}" y="${n(point.y)}" font-size="${n(size)}">${escapeXmlAttribute(text)}</text>`;
}

/**
 * Dessin de la page, découpé à sa tuile : pièces, cotes, carré de calibration et ses textes,
 * placés dans le repère de la page.
 *
 * @param context - Données de la page.
 * @param toPage - Passage du repère du document à celui de la page.
 * @param clipId - Identifiant du chemin de découpe.
 * @returns Les lignes du SVG.
 */
function drawing(
  context: IPrintPageContext,
  toPage: (point: IVec2) => IVec2,
  clipId: string,
): string[] {
  const { content } = context;
  const { corner, size } = content.calibration;
  const top = toPage(vec2(corner.x, corner.y + size));
  const parts = content.contours.map((contour) => {
    const d = [contour.outer, ...contour.holes].map((path) =>
      svgContourPathData(path, toPage, DECIMALS),
    );
    return `   <path d="${d.join(" ")}" fill-rule="evenodd"/>`;
  });
  return [
    `  <g clip-path="url(#${clipId})" fill="none" stroke="#000" stroke-width="${n(PART_STROKE)}">`,
    ...parts,
    `   <rect data-role="calibration" x="${n(top.x)}" y="${n(top.y)}" width="${n(size)}" height="${n(size)}"/>`,
    ...svgDimensionGroup(content.dimensions, toPage, {
      decimals: DECIMALS,
      stroke: "#000",
      strokeWidth: THIN_STROKE,
      fontSize: PRINT_FONT_SIZE,
    }),
    `   <g fill="#000" stroke="none">`,
    ...content.texts.map(
      ({ position, text }) => ` ${textElement(toPage(position), text, PRINT_FONT_SIZE)}`,
    ),
    "   </g>",
    "  </g>",
  ];
}

/**
 * Repères vers une page voisine : ligne pointillée où commence la zone de recouvrement, croix
 * d'assemblage au milieu de cette zone (au même point du dessin sur les deux pages) et
 * libellé de la voisine.
 *
 * @param context - Données de la page.
 * @param row - Rangée de la page.
 * @param column - Colonne de la page.
 * @returns Les lignes du SVG.
 */
function neighborMarks(context: IPrintPageContext, row: number, column: number): string[] {
  const { grid, settings } = context;
  const { margin: m, overlap } = settings;
  const { tile, step, rows, columns } = grid;
  const middle = vec2(m + tile.width / 2, m + tile.height / 2);
  const neighbors = [
    {
      row,
      column: column + 1,
      cross: vec2(m + step.x + overlap / 2, middle.y),
      line: [m + step.x, null],
    },
    { row, column: column - 1, cross: vec2(m + overlap / 2, middle.y), line: [m + overlap, null] },
    {
      row: row + 1,
      column,
      cross: vec2(middle.x, m + step.y + overlap / 2),
      line: [null, m + step.y],
    },
    { row: row - 1, column, cross: vec2(middle.x, m + overlap / 2), line: [null, m + overlap] },
  ] as const;
  return neighbors
    .filter((item) => item.row >= 0 && item.row < rows && item.column >= 0 && item.column < columns)
    .flatMap(({ row: r, column: c, cross, line: [x, y] }) => {
      const guide =
        x === null
          ? `M ${n(m)} ${n(y)} H ${n(m + tile.width)}`
          : `M ${n(x)} ${n(m)} V ${n(m + tile.height)}`;
      const mark = `M ${n(cross.x - CROSS_HALF)} ${n(cross.y)} H ${n(cross.x + CROSS_HALF)} M ${n(cross.x)} ${n(cross.y - CROSS_HALF)} V ${n(cross.y + CROSS_HALF)}`;
      return [
        `  <path data-role="overlap" d="${guide}" stroke-dasharray="2 2"/>`,
        `  <path data-role="mark" d="${mark}"/>`,
        textElement(vec2(cross.x + 1, cross.y - 1), pageLabel(r, c), MARK_FONT_SIZE),
      ];
    });
}

/**
 * SVG d'une page entière, aux dimensions du papier (mm) : dessin découpé à la tuile, cadre de
 * la tuile, repères des pages voisines et, dans la bande du bas, le libellé de la page (et la
 * consigne d'assemblage s'il y a plusieurs pages).
 *
 * @param context - Données de la page.
 * @param row - Rangée (0 en haut).
 * @param column - Colonne (0 à gauche).
 * @returns Le texte SVG.
 * @internal
 */
export function printPageSvg(context: IPrintPageContext, row: number, column: number): string {
  const { grid, settings, content } = context;
  const { paper, tile, step, columns, rows } = grid;
  const m = settings.margin;
  const label = pageLabel(row, column);
  const origin = vec2(content.box.minX + column * step.x, content.box.maxY - row * step.y);
  const toPage = ({ x, y }: IVec2) => vec2(m + x - origin.x, m + origin.y - y);
  const clipId = `tile-${label}`;
  const count = rows * columns;
  const values = { label, index: String(row * columns + column + 1), count: String(count) };
  const footer = [
    fillPrintText(settings.texts.page, values),
    ...(count > 1 ? [settings.texts.assembly] : []),
  ];
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n(paper.width)}mm" height="${n(paper.height)}mm" viewBox="0 0 ${n(paper.width)} ${n(paper.height)}" font-family="sans-serif">`,
    `  <defs><clipPath id="${clipId}"><rect x="${n(m)}" y="${n(m)}" width="${n(tile.width)}" height="${n(tile.height)}"/></clipPath></defs>`,
    ...drawing(context, toPage, clipId),
    `  <g fill="none" stroke="#888" stroke-width="${n(THIN_STROKE)}">`,
    `  <rect data-role="tile" x="${n(m)}" y="${n(m)}" width="${n(tile.width)}" height="${n(tile.height)}"/>`,
    ...neighborMarks(context, row, column),
    "  </g>",
    textElement(
      vec2(m, m + tile.height + PRINT_FOOTER_HEIGHT * 0.7),
      footer.join(" "),
      PRINT_FONT_SIZE * 0.8,
    ),
    "</svg>",
    "",
  ].join("\n");
}
