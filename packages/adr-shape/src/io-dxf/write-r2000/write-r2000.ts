import type { DxfShape, IDxfLayerShapes } from "../dxf-shape";
import { DxfHandles, DxfWriter } from "../dxf-writer";
import { layerNames } from "../write-r12";

/** Code d'unité DXF du millimètre (`$INSUNITS`). */
const MILLIMETERS = 4;

/** Handles des objets auxquels d'autres renvoient. */
interface IFixedHandles {
  readonly modelSpace: string;
  readonly paperSpace: string;
  readonly rootDictionary: string;
  readonly groupDictionary: string;
}

/** Paire code / valeur. */
type Pair = readonly [number, number | string];

/** Enregistrement d'une table : handle imposé (sinon nouveau), sous-classe et champs. */
interface ITableRecord {
  readonly handle?: string;
  readonly subclass: string;
  readonly fields: readonly Pair[];
}

/** Contexte d'écriture : écrivain, handles et objets fixes. */
interface IR2000Context {
  readonly writer: DxfWriter;
  readonly handles: DxfHandles;
  readonly fixed: IFixedHandles;
}

/**
 * Écrit une table de symboles et ses enregistrements (chacun possédé par la table, code 330).
 *
 * @param context - Contexte.
 * @param name - Nom de la table (`LAYER`…).
 * @param records - Enregistrements.
 */
function writeTable(context: IR2000Context, name: string, records: readonly ITableRecord[]): void {
  const { writer, handles } = context;
  const table = handles.create();
  writer.pairs([0, "TABLE"], [2, name], [5, table], [330, 0], [100, "AcDbSymbolTable"]);
  writer.pairs([70, records.length]);
  if (name === "DIMSTYLE") writer.pairs([100, "AcDbDimStyleTable"]);
  for (const { handle, subclass, fields } of records) {
    // Les styles de cote portent leur handle en 105 : le code 5 y est une autre valeur.
    const handleCode = name === "DIMSTYLE" ? 105 : 5;
    writer.pairs([0, name], [handleCode, handle ?? handles.create()], [330, table]);
    writer.pairs([100, "AcDbSymbolTableRecord"], [100, subclass], ...fields);
  }
  writer.pairs([0, "ENDTAB"]);
}

/**
 * Types de ligne obligatoires : ByBlock, ByLayer et Continuous.
 *
 * @returns Les enregistrements.
 */
function lineTypes(): ITableRecord[] {
  return ["ByBlock", "ByLayer", "Continuous"].map((name) => ({
    subclass: "AcDbLinetypeTableRecord",
    fields: [
      [2, name],
      [70, 0],
      [3, name === "Continuous" ? "Solid line" : ""],
      [72, 65],
      [73, 0],
      [40, 0],
    ],
  }));
}

/**
 * Section TABLES : les neuf tables d'un DXF R2000, dans l'ordre attendu (VPORT, VIEW et UCS
 * vides : les lecteurs les créent).
 *
 * @param context - Contexte.
 * @param layers - Noms des calques.
 */
function writeTables(context: IR2000Context, layers: readonly string[]): void {
  const { writer, fixed } = context;
  writer.pairs([0, "SECTION"], [2, "TABLES"]);
  writeTable(context, "VPORT", []);
  writeTable(context, "LTYPE", lineTypes());
  writeTable(
    context,
    "LAYER",
    layers.map((name) => ({
      subclass: "AcDbLayerTableRecord",
      fields: [
        [2, name],
        [70, 0],
        [62, 7],
        [6, "Continuous"],
      ],
    })),
  );
  const style: Pair[] = [
    [2, "Standard"],
    [70, 0],
    [40, 0],
    [41, 1],
    [50, 0],
    [71, 0],
    [42, 2.5],
    [3, "txt"],
    [4, ""],
  ];
  writeTable(context, "STYLE", [{ subclass: "AcDbTextStyleTableRecord", fields: style }]);
  writeTable(context, "VIEW", []);
  writeTable(context, "UCS", []);
  writeTable(context, "APPID", [
    {
      subclass: "AcDbRegAppTableRecord",
      fields: [
        [2, "ACAD"],
        [70, 0],
      ],
    },
  ]);
  writeTable(context, "DIMSTYLE", [
    {
      subclass: "AcDbDimStyleTableRecord",
      fields: [
        [2, "Standard"],
        [70, 0],
      ],
    },
  ]);
  writeTable(context, "BLOCK_RECORD", [
    { handle: fixed.modelSpace, subclass: "AcDbBlockTableRecord", fields: [[2, "*Model_Space"]] },
    { handle: fixed.paperSpace, subclass: "AcDbBlockTableRecord", fields: [[2, "*Paper_Space"]] },
  ]);
  writer.pairs([0, "ENDSEC"]);
}

/**
 * Section BLOCKS : les blocs vides de l'espace objet et de l'espace papier.
 *
 * @param context - Contexte.
 */
function writeBlocks(context: IR2000Context): void {
  const { writer, handles, fixed } = context;
  writer.pairs([0, "SECTION"], [2, "BLOCKS"]);
  for (const [name, owner, paper] of [
    ["*Model_Space", fixed.modelSpace, false],
    ["*Paper_Space", fixed.paperSpace, true],
  ] as const) {
    writer.pairs([0, "BLOCK"], [5, handles.create()], [330, owner], [100, "AcDbEntity"]);
    if (paper) writer.pairs([67, 1]);
    writer.pairs([8, "0"], [100, "AcDbBlockBegin"], [2, name], [70, 0]).point(10, { x: 0, y: 0 });
    writer.pairs([3, name], [1, ""]);
    writer.pairs([0, "ENDBLK"], [5, handles.create()], [330, owner], [100, "AcDbEntity"]);
    if (paper) writer.pairs([67, 1]);
    writer.pairs([8, "0"], [100, "AcDbBlockEnd"]);
  }
  writer.pairs([0, "ENDSEC"]);
}

/**
 * Écrit une spline de degré 3 dont les points de contrôle sont des cubiques mises bout à
 * bout : nœuds triples aux jonctions et quadruples aux extrémités (spline bloquée), ce qui la
 * rend égale, segment par segment, aux courbes de Bézier.
 *
 * @param writer - Écrivain.
 * @param shape - Spline (3n + 1 points de contrôle).
 */
function writeSpline(writer: DxfWriter, shape: DxfShape & { kind: "spline" }): void {
  const count = (shape.controls.length - 1) / 3;
  const knots = [
    0,
    ...Array.from({ length: count + 1 }, (_, index) => [index, index, index]).flat(),
    count,
  ];
  writer.pairs([100, "AcDbSpline"], [210, 0], [220, 0], [230, 1], [70, 8], [71, 3]);
  writer.pairs(
    [72, knots.length],
    [73, shape.controls.length],
    [74, 0],
    [42, "0.0000000001"],
    [43, "0.0000000001"],
  );
  for (const knot of knots) writer.pairs([40, knot]);
  for (const point of shape.controls) writer.point(10, point);
}

/**
 * Écrit une forme en entité R2000 : CIRCLE, LWPOLYLINE ou SPLINE, possédée par l'espace
 * objet.
 *
 * @param context - Contexte.
 * @param layer - Calque.
 * @param shape - Forme.
 */
function writeShape(context: IR2000Context, layer: string, shape: DxfShape): void {
  const { writer, handles, fixed } = context;
  const type = { circle: "CIRCLE", polyline: "LWPOLYLINE", spline: "SPLINE" }[shape.kind];
  writer.pairs(
    [0, type],
    [5, handles.create()],
    [330, fixed.modelSpace],
    [100, "AcDbEntity"],
    [8, layer],
  );
  if (shape.kind === "circle") {
    writer.pairs([100, "AcDbCircle"]).point(10, shape.center).real(40, shape.radius);
  } else if (shape.kind === "spline") {
    writeSpline(writer, shape);
  } else {
    writer.pairs(
      [100, "AcDbPolyline"],
      [90, shape.vertices.length],
      [70, shape.closed ? 1 : 0],
      [43, 0],
    );
    for (const { position, bulge } of shape.vertices) {
      writer.real(10, position.x).real(20, position.y);
      if (bulge !== 0) writer.bulge(bulge);
    }
  }
}

/**
 * Section OBJECTS : dictionnaire racine et dictionnaire des groupes, exigés par R2000.
 *
 * @param context - Contexte.
 */
function writeObjects(context: IR2000Context): void {
  const { writer, fixed } = context;
  writer.pairs(
    [0, "SECTION"],
    [2, "OBJECTS"],
    [0, "DICTIONARY"],
    [5, fixed.rootDictionary],
    [330, 0],
    [100, "AcDbDictionary"],
    [281, 1],
    [3, "ACAD_GROUP"],
    [350, fixed.groupDictionary],
    [0, "DICTIONARY"],
    [5, fixed.groupDictionary],
    [330, fixed.rootDictionary],
    [100, "AcDbDictionary"],
    [281, 1],
    [0, "ENDSEC"],
  );
}

/**
 * Écrit un DXF R2000 (AC1015) complet : en-tête (version, premier handle libre, unité mm),
 * classes, tables, blocs, entités et objets, chaque objet identifié par un handle et rattaché
 * à son propriétaire (code 330), selon la référence DXF d'AutoCAD 2000.
 *
 * @param groups - Formes par calque.
 * @param decimals - Décimales des coordonnées.
 * @returns Le texte DXF.
 * @internal
 */
export function writeR2000(groups: readonly IDxfLayerShapes[], decimals: number): string {
  const handles = new DxfHandles();
  const fixed = {
    modelSpace: handles.create(),
    paperSpace: handles.create(),
    rootDictionary: handles.create(),
    groupDictionary: handles.create(),
  };
  const context = { writer: new DxfWriter(decimals), handles, fixed };
  context.writer.pairs([0, "SECTION"], [2, "CLASSES"], [0, "ENDSEC"]);
  writeTables(context, layerNames(groups));
  writeBlocks(context);
  context.writer.pairs([0, "SECTION"], [2, "ENTITIES"]);
  for (const { layer, shapes } of groups) {
    for (const shape of shapes) writeShape(context, layer, shape);
  }
  context.writer.pairs([0, "ENDSEC"]);
  writeObjects(context);
  const header = new DxfWriter(decimals).pairs(
    [0, "SECTION"],
    [2, "HEADER"],
    [9, "$ACADVER"],
    [1, "AC1015"],
    [9, "$DWGCODEPAGE"],
    [3, "ANSI_1252"],
    [9, "$HANDSEED"],
    [5, handles.seed()],
    [9, "$INSUNITS"],
    [70, MILLIMETERS],
    [9, "$MEASUREMENT"],
    [70, 1],
    [0, "ENDSEC"],
  );
  return `${header.text()}${context.writer.pairs([0, "EOF"]).text()}`;
}
