import { findPart, partWorldContour, type IShapeDocument } from "../../document";
import {
  contoursBounds,
  pointsBounds,
  svgDimensionPoints,
  svgDimensions,
  unionBounds,
  type ISvgDimension,
} from "../../io-shared";
import type { IBounds } from "../../measure";
import type { IContour } from "../../path";
import { vec2, type IVec2 } from "../../vector";
import { fillPrintText, PRINT_FONT_SIZE, type IPrintSettings } from "../print-settings";
import type { IPrintTemplateOptions } from "../print-template-options";

/** Écart entre les pièces et le bloc de calibration (mm). */
const CALIBRATION_GAP = 10;

/** Écart entre le carré de calibration et ses textes (mm). */
const TEXT_GAP = 3;

/** Largeur moyenne d'un caractère, en tailles de texte, pour réserver la place des textes. */
const CHARACTER_WIDTH_RATIO = 0.6;

/** Largeur maximale des textes du bloc de calibration (mm). */
const MAX_TEXT_WIDTH = 90;

/** Largeur minimale des textes du bloc, même sur un papier étroit (mm). */
const MIN_TEXT_WIDTH = 30;

/** Interligne, en tailles de texte. */
const LINE_HEIGHT = 1.5;

/**
 * Ligne de texte imprimée dans le repère du document (point de départ de la ligne de base).
 *
 * @internal
 */
export interface IPrintText {
  readonly position: IVec2;
  readonly text: string;
}

/**
 * Contenu d'un gabarit, dans le repère du document : contours des pièces, cotes, carré de
 * calibration (coin inférieur gauche et côté), ses textes, et la boîte qui contient le tout.
 *
 * @internal
 */
export interface IPrintContent {
  readonly contours: readonly IContour[];
  readonly dimensions: readonly ISvgDimension[];
  readonly calibration: { readonly corner: IVec2; readonly size: number };
  readonly texts: readonly IPrintText[];
  readonly box: IBounds;
}

/**
 * Boîte des pièces et de leurs cotes.
 *
 * @param contours - Contours.
 * @param dimensions - Cotes.
 * @returns La boîte, ou `undefined` sans pièce ni cote.
 */
function partsBounds(
  contours: readonly IContour[],
  dimensions: readonly ISvgDimension[],
): IBounds | undefined {
  const bounds = contoursBounds(contours);
  const points = svgDimensionPoints(dimensions, PRINT_FONT_SIZE);
  return points.length > 0 ? unionBounds(bounds, pointsBounds(points)) : bounds;
}

/**
 * Coupe un texte en lignes d'au plus `maxCharacters` caractères, entre les mots (un mot plus
 * long reste entier sur sa ligne).
 *
 * @param text - Texte.
 * @param maxCharacters - Caractères par ligne.
 * @returns Les lignes.
 * @internal
 */
export function wrapText(text: string, maxCharacters: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= maxCharacters) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/**
 * Lignes des textes du bloc de calibration (titre, puis consigne), coupées pour tenir à côté du
 * carré dans la largeur d'une page portrait : le bloc ne fait jamais déborder une petite pièce
 * sur une deuxième page.
 *
 * @param settings - Réglages.
 * @returns Les lignes et leur largeur réservée (mm).
 */
function blockLines(settings: IPrintSettings): { lines: string[]; width: number } {
  const room = settings.paper.width - 2 * settings.margin - settings.calibrationSize - TEXT_GAP;
  const width = Math.min(MAX_TEXT_WIDTH, Math.max(MIN_TEXT_WIDTH, room));
  const maxCharacters = Math.floor(width / (CHARACTER_WIDTH_RATIO * PRINT_FONT_SIZE));
  const texts = [
    ...(settings.title === undefined ? [] : [settings.title]),
    fillPrintText(settings.texts.calibration, { size: String(settings.calibrationSize) }),
  ];
  return { lines: texts.flatMap((text) => wrapText(text, maxCharacters)), width };
}

/**
 * Contenu à imprimer : les pièces demandées placées dans le repère du document, leurs cotes, et
 * au-dessus d'elles, aligné à gauche, le carré de calibration suivi du titre et de sa
 * consigne. Le bloc de calibration est ainsi au coin supérieur gauche du contenu, donc sur la
 * première page.
 *
 * @param document - Document.
 * @param options - Options (pièces).
 * @param settings - Réglages.
 * @returns Le contenu.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si une pièce demandée n'existe pas.
 * @internal
 */
export function printContent(
  document: IShapeDocument,
  options: IPrintTemplateOptions,
  settings: IPrintSettings,
): IPrintContent {
  const parts = options.partIds
    ? options.partIds.map((id) => findPart(document, id))
    : document.parts;
  const ids = new Set(parts.map(({ id }) => id));
  const contours = parts.map(({ id }) => partWorldContour(document, id));
  const dimensions = settings.dimensions ? svgDimensions(document, ids, document.displayUnit) : [];
  const bounds = partsBounds(contours, dimensions);
  const size = settings.calibrationSize;
  const { lines, width } = blockLines(settings);
  // Le bloc a la hauteur du carré, ou celle des textes s'ils sont plus longs (descente comprise).
  const height = Math.max(size, PRINT_FONT_SIZE * (LINE_HEIGHT * lines.length));
  const bottom = bounds ? bounds.maxY + CALIBRATION_GAP : 0;
  const top = bottom + height;
  const corner = vec2(bounds?.minX ?? 0, top - size);
  const left = corner.x + size + TEXT_GAP;
  const texts = lines.map((text, index) => ({
    position: vec2(left, top - PRINT_FONT_SIZE * (1 + LINE_HEIGHT * index)),
    text,
  }));
  const block = { minX: corner.x, minY: bottom, maxX: left + width, maxY: top };
  return {
    contours,
    dimensions,
    calibration: { corner, size },
    texts,
    box: unionBounds(bounds, block),
  };
}
