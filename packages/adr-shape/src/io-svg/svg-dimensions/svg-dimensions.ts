import { type IDimensionGeometry, dimensionGeometry, dimensionText } from "../../dimension";
import { type Dimension, dimensionPartIds, type IShapeDocument } from "../../document";
import type { IBounds } from "../../measure";
import type { ELengthUnit } from "../../units";
import { type IVec2, vec2, vec2Add, vec2Perp, vec2Scale, vec2Sub } from "../../vector";
import { escapeXmlAttribute, formatSvgNumber } from "../svg-format";

/** Longueur d'une flèche, en tailles de texte (3,5 mm de texte : flèche de 2,8 mm). */
const ARROW_LENGTH_RATIO = 0.8;

/** Demi-largeur d'une flèche, en longueurs de flèche. */
const ARROW_HALF_WIDTH_RATIO = 1 / 6;

/** Écart entre la ligne de cote et le pied du texte, en tailles de texte. */
const TEXT_GAP_RATIO = 0.3;

/** Largeur moyenne d'un caractère, en tailles de texte, pour réserver la place du texte. */
const CHARACTER_WIDTH_RATIO = 0.6;

/**
 * Cote exportée : sa géométrie et son texte.
 *
 * @internal
 */
export interface ISvgDimension {
  /** Cote. */
  readonly dimension: Dimension;
  /** Géométrie, repère du document. */
  readonly geometry: IDimensionGeometry;
  /** Texte affiché. */
  readonly text: string;
}

/**
 * Réglages du dessin des cotes.
 *
 * @internal
 */
export interface ISvgDimensionStyle {
  /** Décimales des coordonnées. */
  readonly decimals: number;
  /** Couleur du trait et du texte. */
  readonly stroke: string;
  /** Épaisseur du trait (mm). */
  readonly strokeWidth: number;
  /** Taille du texte (mm). */
  readonly fontSize: number;
}

/**
 * Cotes dont toutes les pièces sont exportées, avec leur géométrie et leur texte.
 *
 * @param document - Document.
 * @param partIds - Pièces exportées.
 * @param unit - Unité d'affichage des valeurs.
 * @returns Les cotes, dans l'ordre du document.
 * @internal
 */
export function svgDimensions(
  document: IShapeDocument,
  partIds: ReadonlySet<string>,
  unit: ELengthUnit,
): ISvgDimension[] {
  return document.dimensions
    .filter((dimension) => dimensionPartIds(dimension).every((id) => partIds.has(id)))
    .map((dimension) => {
      const geometry = dimensionGeometry(document, dimension);
      return { dimension, geometry, text: dimensionText(dimension, geometry.value, unit) };
    });
}

/**
 * Points extrêmes des cotes, texte compris (place réservée autour de son ancrage, quelle que
 * soit son orientation), pour la boîte englobante de l'export.
 *
 * @param dimensions - Cotes.
 * @param fontSize - Taille du texte (mm).
 * @returns Les points, repère du document.
 * @internal
 */
export function svgDimensionPoints(
  dimensions: readonly ISvgDimension[],
  fontSize: number,
): IVec2[] {
  return dimensions.flatMap(({ geometry, text }) => {
    const reach = Math.max(fontSize, (text.length * CHARACTER_WIDTH_RATIO * fontSize) / 2);
    const { x, y } = geometry.textPosition;
    return [
      ...geometry.line,
      ...geometry.extensionLines.flat(),
      vec2(x - reach, y - reach),
      vec2(x + reach, y + reach),
    ];
  });
}

/**
 * Boîte de points.
 *
 * @param points - Points, au moins un.
 * @returns La boîte.
 * @internal
 */
export function pointsBounds(points: readonly IVec2[]): IBounds {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

/**
 * Éléments SVG d'une cote : lignes (attache et cote), flèches pleines, texte tourné.
 *
 * @param item - Cote.
 * @param toSvg - Passage au repère du SVG.
 * @param style - Réglages.
 * @returns Les lignes du SVG.
 */
function dimensionElement(
  { dimension, geometry, text }: ISvgDimension,
  toSvg: (point: IVec2) => IVec2,
  style: ISvgDimensionStyle,
): string[] {
  const format = (value: number) => formatSvgNumber(value, style.decimals);
  const point = (p: IVec2) => {
    const { x, y } = toSvg(p);
    return `${format(x)} ${format(y)}`;
  };
  const segments = [geometry.line, ...geometry.extensionLines];
  const lines = segments.map(([a, b]) => `M ${point(a)} L ${point(b)}`).join(" ");
  const length = style.fontSize * ARROW_LENGTH_RATIO;
  const arrows = geometry.arrows.map(({ tip, direction }) => {
    const base = vec2Sub(tip, vec2Scale(direction, length));
    const side = vec2Scale(vec2Perp(direction), length * ARROW_HALF_WIDTH_RATIO);
    const d = `M ${point(tip)} L ${point(vec2Add(base, side))} L ${point(vec2Sub(base, side))} Z`;
    return `    <path d="${d}" fill="${escapeXmlAttribute(style.stroke)}" stroke="none"/>`;
  });
  const angle = geometry.textAngle;
  const up = vec2Perp(vec2(Math.cos(angle), Math.sin(angle)));
  const anchor = toSvg(
    vec2Add(geometry.textPosition, vec2Scale(up, style.fontSize * TEXT_GAP_RATIO)),
  );
  const [x, y] = [format(anchor.x), format(anchor.y)];
  // Le retournement de l'axe y inverse le sens des rotations.
  const rotation = format((-angle * 180) / Math.PI);
  return [
    `   <g data-dimension="${escapeXmlAttribute(dimension.id)}">`,
    `    <path d="${lines}"/>`,
    ...arrows,
    `    <text x="${x}" y="${y}" transform="rotate(${rotation} ${x} ${y})" fill="${escapeXmlAttribute(style.stroke)}" stroke="none">${escapeXmlAttribute(text)}</text>`,
    "   </g>",
  ];
}

/**
 * Groupe SVG des cotes, au-dessus des pièces.
 *
 * @param dimensions - Cotes.
 * @param toSvg - Passage au repère du SVG.
 * @param style - Réglages.
 * @returns Les lignes du SVG (aucune sans cote).
 * @internal
 */
export function svgDimensionGroup(
  dimensions: readonly ISvgDimension[],
  toSvg: (point: IVec2) => IVec2,
  style: ISvgDimensionStyle,
): string[] {
  if (dimensions.length === 0) return [];
  const attributes = [
    'data-role="dimensions"',
    'fill="none"',
    `stroke="${escapeXmlAttribute(style.stroke)}"`,
    `stroke-width="${formatSvgNumber(style.strokeWidth, style.decimals)}"`,
    `font-size="${formatSvgNumber(style.fontSize, style.decimals)}"`,
    'text-anchor="middle"',
  ].join(" ");
  return [
    `  <g ${attributes}>`,
    ...dimensions.flatMap((item) => dimensionElement(item, toSvg, style)),
    "  </g>",
  ];
}
