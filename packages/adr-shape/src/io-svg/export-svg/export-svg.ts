import { assertArgument, assertPositive, itemAt } from "../../assert";
import { findPart, partWorldContour, type IShapeDocument } from "../../document";
import { bezierBounds, type IBounds } from "../../measure";
import { pathSegments, type IAnchor, type IArcOrigin, type IContour, type IPath } from "../../path";
import { vec2, vec2Equals, type IVec2 } from "../../vector";
import {
  pointsBounds,
  svgDimensionGroup,
  svgDimensionPoints,
  svgDimensions,
} from "../svg-dimensions";
import type { ISvgExportOptions } from "../svg-export-options";
import { escapeXmlAttribute, formatSvgNumber } from "../svg-format";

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
 * Commande SVG d'un segment : `L` s'il est droit, `A` s'il porte une origine d'arc, `C`
 * sinon.
 *
 * @param anchor - Ancre de départ du segment.
 * @param segment - Points de contrôle du segment (repère du document).
 * @param toSvg - Passage au repère du SVG.
 * @param format - Écriture d'un nombre.
 * @returns La commande.
 */
function segmentCommand(
  anchor: IAnchor,
  segment: readonly [IVec2, IVec2, IVec2, IVec2],
  toSvg: ToSvg,
  format: (value: number) => string,
): string {
  const point = (p: IVec2) => {
    const { x, y } = toSvg(p);
    return `${format(x)} ${format(y)}`;
  };
  const [p0, p1, p2, p3] = segment;
  if (anchor.arc) {
    const { radius, sweepAngle } = anchor.arc;
    // Le retournement de l'axe y inverse le sens : un balayage trigonométrique (positif)
    // devient un balayage de drapeau 0 dans le repère du SVG.
    const large = Math.abs(sweepAngle) > Math.PI ? 1 : 0;
    const sweep = sweepAngle > 0 ? 0 : 1;
    return `A ${format(radius)} ${format(radius)} 0 ${String(large)} ${String(sweep)} ${point(p3)}`;
  }
  if (vec2Equals(p0, p1, 0) && vec2Equals(p2, p3, 0)) return `L ${point(p3)}`;
  return `C ${point(p1)} ${point(p2)} ${point(p3)}`;
}

/**
 * Données d'un tracé fermé (`M … Z`).
 *
 * @param path - Tracé, repère du document.
 * @param toSvg - Passage au repère du SVG.
 * @param decimals - Décimales.
 * @returns Les données du tracé.
 */
function pathData(path: IPath, toSvg: ToSvg, decimals: number): string {
  const format = (value: number) => formatSvgNumber(value, decimals);
  const commands = pathSegments(path).map((segment, index) =>
    segmentCommand(
      itemAt(path.anchors, index),
      [segment.p0, segment.p1, segment.p2, segment.p3],
      toSvg,
      format,
    ),
  );
  const start = toSvg(itemAt(path.anchors, 0).position);
  const move = `M ${format(start.x)} ${format(start.y)}`;
  // Les tracés d'un contour sont toujours fermés.
  return [move, ...commands, "Z"].join(" ");
}

/**
 * Réunit deux boîtes englobantes.
 *
 * @param a - Première boîte, ou `undefined`.
 * @param b - Seconde boîte.
 * @returns La plus petite boîte qui contient les deux.
 */
function union(a: IBounds | undefined, b: IBounds): IBounds {
  return a
    ? {
        minX: Math.min(a.minX, b.minX),
        minY: Math.min(a.minY, b.minY),
        maxX: Math.max(a.maxX, b.maxX),
        maxY: Math.max(a.maxY, b.maxY),
      }
    : b;
}

/**
 * Boîte englobante exacte d'un arc de cercle : ses extrémités et les points cardinaux
 * (multiples de 90°) que balaie l'arc. La boîte de la cubique qui l'approche déborderait
 * d'environ 0,03 % du rayon, visible sur la taille d'un fichier 1:1.
 *
 * @param arc - Origine d'arc.
 * @returns La boîte.
 */
function arcBounds(arc: IArcOrigin): IBounds {
  const { center, radius, startAngle, sweepAngle } = arc;
  const low = Math.min(startAngle, startAngle + sweepAngle);
  const high = Math.max(startAngle, startAngle + sweepAngle);
  const angles = [low, high];
  for (let k = Math.ceil(low / (Math.PI / 2)); (k * Math.PI) / 2 < high; k += 1) {
    angles.push((k * Math.PI) / 2);
  }
  const xs = angles.map((angle) => center.x + radius * Math.cos(angle));
  const ys = angles.map((angle) => center.y + radius * Math.sin(angle));
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

/**
 * Boîte englobante des contours exportés (extérieurs seulement : les trous sont dedans), arcs
 * comptés exactement.
 *
 * @param contours - Contours, repère du document.
 * @returns La boîte, ou `undefined` sans contour.
 */
function exportBounds(contours: readonly IContour[]): IBounds | undefined {
  let bounds: IBounds | undefined;
  for (const { outer } of contours) {
    pathSegments(outer).forEach((segment, index) => {
      const { arc } = itemAt(outer.anchors, index);
      bounds = union(bounds, arc ? arcBounds(arc) : bezierBounds(segment));
    });
  }
  return bounds;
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
  const partBounds = exportBounds(contours);
  const bounds = points.length > 0 ? union(partBounds, pointsBounds(points)) : partBounds;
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
    const d = [contour.outer, ...contour.holes].map((path) => pathData(path, toSvg, decimals));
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
