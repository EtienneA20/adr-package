import { assertArgument, assertPositive, itemAt } from "../../assert";
import { findPart, partWorldContour, type IShapeDocument } from "../../document";
import {
  contoursBounds,
  escapeXmlAttribute,
  formatSvgNumber,
  pointsBounds,
  svgContourPathData,
  svgDimensionGroup,
  svgDimensionPoints,
  svgDimensions,
  unionBounds,
} from "../../io-shared";
import { vec2, type IVec2 } from "../../vector";
import type { ISvgExportOptions } from "../svg-export-options";

/** Réglages de l'export, options validées et complétées. */
interface IExportSettings {
  readonly decimals: number;
  readonly margin: number;
  readonly stroke: string;
  readonly strokeWidth: number;
  readonly fill: string;
  readonly fontSize: number;
}

/** Passage du repère du document (mm, y vers le haut) à celui du SVG (mm, y vers le bas). */
type ToSvg = (point: IVec2) => IVec2;

/** Taille par défaut du texte des cotes (mm) : hauteur courante en dessin technique. */
const DEFAULT_DIMENSION_FONT_SIZE = 3.5;

/**
 * Taille du texte des cotes, validée.
 *
 * @param options - Options.
 * @returns La taille (mm).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si elle n'est pas strictement positive.
 */
function fontSizeOf(options: ISvgExportOptions): number {
  const size = options.dimensionFontSize ?? DEFAULT_DIMENSION_FONT_SIZE;
  assertPositive(size, "dimensionFontSize");
  return size;
}

/**
 * Valide et complète les options.
 *
 * @param options - Options.
 * @returns Les réglages.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour des décimales, une marge, une épaisseur
 * ou une taille de texte invalides.
 */
function exportSettings(options: ISvgExportOptions): IExportSettings {
  const { decimals = 3, margin = 0, strokeWidth = 0.1 } = options;
  assertArgument(
    Number.isInteger(decimals) && decimals >= 0 && decimals <= 15,
    "decimals",
    decimals,
    "un entier de 0 à 15",
  );
  assertArgument(Number.isFinite(margin) && margin >= 0, "margin", margin, "un nombre positif");
  assertArgument(
    Number.isFinite(strokeWidth) && strokeWidth >= 0,
    "strokeWidth",
    strokeWidth,
    "un nombre positif",
  );
  return {
    decimals,
    margin,
    strokeWidth,
    fontSize: fontSizeOf(options),
    stroke: options.stroke ?? "#000",
    fill: options.fill ?? "none",
  };
}

/**
 * Exporte des pièces en SVG à l'échelle 1:1, pour une découpeuse laser, une machine à
 * commande numérique ou un traceur.
 *
 * `width` et `height` sont en millimètres et la `viewBox` compte en millimètres : le fichier
 * s'imprime et se découpe à la bonne taille. Une pièce donne un `<path>` (extérieur et trous
 * en sous-tracés, `fill-rule="evenodd"`), placé dans le repère du document et retourné
 * (y vers le bas) sans attribut `transform`, que certains logiciels de découpe ignorent. Les
 * segments droits s'écrivent `L`, les segments à origine d'arc `A` (vrais arcs de cercle) et
 * les autres `C`. Chaque `<path>` porte l'identifiant (`id`) et le nom (`data-name`) de la
 * pièce : `importSvg` les relit.
 *
 * @param document - Document.
 * @param options - Pièces, précision, marge et style du trait.
 * @returns Le texte SVG.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si une pièce demandée n'existe pas ;
 * `INVALID_ARGUMENT` pour des décimales, une marge ou une épaisseur invalides.
 * @example
 * ```ts
 * const svg = exportSvg(document, { margin: 5 });
 * // <svg xmlns="http://www.w3.org/2000/svg" width="110mm" height="60mm" viewBox="0 0 110 60">…
 * ```
 * @since 0.1.0
 */
export function exportSvg(document: IShapeDocument, options: ISvgExportOptions = {}): string {
  const settings = exportSettings(options);
  const wanted = new Set(options.partIds?.map((id) => findPart(document, id).id));
  const parts = options.partIds
    ? document.parts.filter(({ id }) => wanted.has(id))
    : document.parts;
  const contours = parts.map(({ id }) => partWorldContour(document, id));
  const ids = new Set(parts.map(({ id }) => id));
  const dimensions = options.dimensions ? svgDimensions(document, ids, document.displayUnit) : [];
  const points = svgDimensionPoints(dimensions, settings.fontSize);
  const partBounds = contoursBounds(contours);
  const bounds = points.length > 0 ? unionBounds(partBounds, pointsBounds(points)) : partBounds;
  const { minX, minY, maxX, maxY } = bounds ?? { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  const { margin, decimals } = settings;
  const toSvg: ToSvg = ({ x, y }) => vec2(x - minX + margin, maxY + margin - y);
  const width = formatSvgNumber(maxX - minX + 2 * margin, decimals);
  const height = formatSvgNumber(maxY - minY + 2 * margin, decimals);
  const style = [
    `fill="${escapeXmlAttribute(settings.fill)}"`,
    `stroke="${escapeXmlAttribute(settings.stroke)}"`,
    `stroke-width="${formatSvgNumber(settings.strokeWidth, decimals)}"`,
    'fill-rule="evenodd"',
  ].join(" ");
  const elements = parts.map((part, index) => {
    const contour = itemAt(contours, index);
    const d = [contour.outer, ...contour.holes].map((path) =>
      svgContourPathData(path, toSvg, decimals),
    );
    return `  <path id="${escapeXmlAttribute(part.id)}" data-name="${escapeXmlAttribute(part.name)}" d="${d.join(" ")}" ${style}/>`;
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}">`,
    ...elements,
    ...svgDimensionGroup(dimensions, toSvg, settings),
    "</svg>",
    "",
  ].join("\n");
}
