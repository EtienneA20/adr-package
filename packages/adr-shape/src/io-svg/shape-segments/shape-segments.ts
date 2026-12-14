import { itemAt } from "../../assert";
import { NumberScanner, parsePathData, type SvgPathSegment } from "../../svg-path-data";
import { vec2, type IVec2 } from "../../vector";
import type { IXmlElement } from "../../xml";
import { userLength } from "../svg-length";

/** Lecture d'un attribut de longueur d'un élément. */
type Length = (name: string, fallback?: number) => number;

/**
 * Arc de cercle ou d'ellipse, sens des angles croissants (`sweep-flag` 1).
 *
 * @param rx - Rayon horizontal.
 * @param ry - Rayon vertical.
 * @param to - Arrivée.
 * @returns Le segment.
 */
function arcTo(rx: number, ry: number, to: IVec2): SvgPathSegment {
  return { kind: "arc", rx, ry, rotation: 0, largeArc: false, sweep: true, to };
}

/**
 * Polygone fermé ou polyligne ouverte.
 *
 * @param points - Sommets.
 * @param closed - Fermé (`polygon`, `rect`).
 * @returns Les segments.
 */
function polyline(points: readonly IVec2[], closed: boolean): SvgPathSegment[] {
  const [first, ...rest] = points;
  if (!first) return [];
  const lines = rest.map((to): SvgPathSegment => ({ kind: "line", to }));
  return [{ kind: "move", to: first }, ...lines, ...(closed ? [{ kind: "close" } as const] : [])];
}

/**
 * Rayon d'un coin de rectangle : l'autre rayon s'il manque, borné à la demi-dimension.
 *
 * @param own - Attribut du rayon, ou `undefined`.
 * @param other - Attribut de l'autre rayon, ou `undefined`.
 * @param half - Demi-largeur ou demi-hauteur.
 * @returns Le rayon.
 */
function cornerRadius(own: string | undefined, other: string | undefined, half: number): number {
  const value = userLength(own, -1);
  const fallback = userLength(other, -1);
  return Math.min(half, Math.max(0, value >= 0 ? value : fallback));
}

/**
 * Segments d'un `rect`, coins arrondis compris (SVG 1.1, § 9.2).
 *
 * @param element - Élément.
 * @param length - Lecture des longueurs.
 * @returns Les segments (aucun pour une largeur ou une hauteur nulle).
 */
function rectSegments(element: IXmlElement, length: Length): SvgPathSegment[] {
  const x = length("x");
  const y = length("y");
  const width = length("width");
  const height = length("height");
  if (width <= 0 || height <= 0) return [];
  const { attributes } = element;
  const rx = cornerRadius(attributes.get("rx"), attributes.get("ry"), width / 2);
  const ry = cornerRadius(attributes.get("ry"), attributes.get("rx"), height / 2);
  const right = x + width;
  const bottom = y + height;
  if (rx === 0 || ry === 0) {
    return polyline([vec2(x, y), vec2(right, y), vec2(right, bottom), vec2(x, bottom)], true);
  }
  return [
    { kind: "move", to: vec2(x + rx, y) },
    { kind: "line", to: vec2(right - rx, y) },
    arcTo(rx, ry, vec2(right, y + ry)),
    { kind: "line", to: vec2(right, bottom - ry) },
    arcTo(rx, ry, vec2(right - rx, bottom)),
    { kind: "line", to: vec2(x + rx, bottom) },
    arcTo(rx, ry, vec2(x, bottom - ry)),
    { kind: "line", to: vec2(x, y + ry) },
    arcTo(rx, ry, vec2(x + rx, y)),
    { kind: "close" },
  ];
}

/**
 * Segments d'une ellipse (ou d'un cercle) : deux demi-arcs.
 *
 * @param center - Centre.
 * @param rx - Rayon horizontal.
 * @param ry - Rayon vertical.
 * @returns Les segments (aucun pour un rayon nul).
 */
function ellipseSegments(center: IVec2, rx: number, ry: number): SvgPathSegment[] {
  if (rx <= 0 || ry <= 0) return [];
  const start = vec2(center.x + rx, center.y);
  return [
    { kind: "move", to: start },
    arcTo(rx, ry, vec2(center.x - rx, center.y)),
    arcTo(rx, ry, start),
    { kind: "close" },
  ];
}

/**
 * Sommets de l'attribut `points` ; un nombre orphelin final est ignoré, comme une erreur
 * de la liste arrête le tracé (SVG 1.1, § 9.7).
 *
 * @param text - Attribut, ou `undefined`.
 * @returns Les sommets.
 * @throws {@link ShapeError} `INVALID_SVG` pour une valeur qui n'est pas un nombre.
 */
function points(text = ""): IVec2[] {
  const scanner = new NumberScanner(text, "Liste de points");
  const values: number[] = [];
  while (scanner.more()) values.push(scanner.number());
  const result: IVec2[] = [];
  for (let index = 0; index + 1 < values.length; index += 2) {
    result.push(vec2(itemAt(values, index), itemAt(values, index + 1)));
  }
  return result;
}

/** Segments de chaque élément de forme, par nom local. */
const SHAPES: ReadonlyMap<string, (element: IXmlElement, length: Length) => SvgPathSegment[]> =
  new Map([
    ["path", (element) => parsePathData(element.attributes.get("d") ?? "")],
    ["rect", rectSegments],
    [
      "circle",
      (_element, length) => {
        const r = length("r");
        return ellipseSegments(vec2(length("cx"), length("cy")), r, r);
      },
    ],
    [
      "ellipse",
      (_element, length) =>
        ellipseSegments(vec2(length("cx"), length("cy")), length("rx"), length("ry")),
    ],
    [
      "line",
      (_element, length) =>
        polyline([vec2(length("x1"), length("y1")), vec2(length("x2"), length("y2"))], false),
    ],
    ["polyline", (element) => polyline(points(element.attributes.get("points")), false)],
    ["polygon", (element) => polyline(points(element.attributes.get("points")), true)],
  ]);

/**
 * Segments d'un élément de forme (`path`, `rect`, `circle`, `ellipse`, `line`, `polyline`,
 * `polygon`), en unités utilisateur. Une forme de dimension nulle ne dessine rien.
 *
 * @param element - Élément.
 * @param name - Nom local de l'élément.
 * @returns Les segments, ou `undefined` si l'élément n'est pas une forme.
 * @throws {@link ShapeError} `INVALID_SVG` pour des données de tracé ou des points mal formés.
 * @internal
 */
export function shapeSegments(element: IXmlElement, name: string): SvgPathSegment[] | undefined {
  const length: Length = (attribute, fallback) =>
    userLength(element.attributes.get(attribute), fallback);
  return SHAPES.get(name)?.(element, length);
}
