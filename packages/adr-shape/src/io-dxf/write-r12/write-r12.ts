import type { FlatDxfShape, IDxfLayerShapes } from "../dxf-shape";
import { DxfWriter } from "../dxf-writer";

/** Code d'unité DXF du millimètre (`$INSUNITS`). */
const MILLIMETERS = 4;

/**
 * Noms des calques utilisés, précédés du calque « 0 » que tout dessin déclare.
 *
 * @param groups - Formes par calque.
 * @returns Les noms, sans doublon.
 * @internal
 */
export function layerNames(groups: readonly IDxfLayerShapes[]): string[] {
  return [...new Set(["0", ...groups.map(({ layer }) => layer)])];
}

/**
 * Écrit une forme en entités R12 : CIRCLE, ou POLYLINE suivie de ses VERTEX et d'un SEQEND.
 *
 * @param writer - Écrivain.
 * @param layer - Calque.
 * @param shape - Forme.
 */
function writeShape(writer: DxfWriter, layer: string, shape: FlatDxfShape): void {
  if (shape.kind === "circle") {
    writer.pairs([0, "CIRCLE"], [8, layer]).point(10, shape.center).real(40, shape.radius);
    return;
  }
  writer
    .pairs([0, "POLYLINE"], [8, layer], [66, 1])
    .point(10, { x: 0, y: 0 })
    .pairs([70, shape.closed ? 1 : 0]);
  for (const { position, bulge } of shape.vertices) {
    writer.pairs([0, "VERTEX"], [8, layer]).point(10, position);
    if (bulge !== 0) writer.bulge(bulge);
  }
  writer.pairs([0, "SEQEND"], [8, layer]);
}

/**
 * Écrit un DXF R12 (AC1009) : en-tête (version, unité mm), tables des types de ligne et des
 * calques, section BLOCKS vide et entités. R12 se passe de handles et reste lu par tous les
 * logiciels de découpe.
 *
 * @param groups - Formes par calque.
 * @param decimals - Décimales des coordonnées.
 * @returns Le texte DXF.
 * @internal
 */
export function writeR12(
  groups: readonly IDxfLayerShapes<FlatDxfShape>[],
  decimals: number,
): string {
  const writer = new DxfWriter(decimals);
  const layers = layerNames(groups);
  writer.pairs(
    [0, "SECTION"],
    [2, "HEADER"],
    [9, "$ACADVER"],
    [1, "AC1009"],
    [9, "$INSUNITS"],
    [70, MILLIMETERS],
    [0, "ENDSEC"],
    [0, "SECTION"],
    [2, "TABLES"],
    [0, "TABLE"],
    [2, "LTYPE"],
    [70, 1],
    [0, "LTYPE"],
    [2, "CONTINUOUS"],
    [70, 0],
    [3, "Solid line"],
    [72, 65],
    [73, 0],
    [40, 0],
    [0, "ENDTAB"],
    [0, "TABLE"],
    [2, "LAYER"],
    [70, layers.length],
  );
  for (const name of layers) {
    writer.pairs([0, "LAYER"], [2, name], [70, 0], [62, 7], [6, "CONTINUOUS"]);
  }
  writer.pairs([0, "ENDTAB"], [0, "ENDSEC"], [0, "SECTION"], [2, "BLOCKS"], [0, "ENDSEC"]);
  writer.pairs([0, "SECTION"], [2, "ENTITIES"]);
  for (const { layer, shapes } of groups) {
    for (const shape of shapes) writeShape(writer, layer, shape);
  }
  return writer.pairs([0, "ENDSEC"], [0, "EOF"]).text();
}
