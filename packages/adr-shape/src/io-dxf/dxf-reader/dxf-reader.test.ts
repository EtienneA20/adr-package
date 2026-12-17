import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf } from "../../test-utils";
import { readDxf, readDxfPairs } from "./dxf-reader";

/** DXF à partir de paires `[code, valeur]`. */
const dxf = (...pairs: readonly (readonly [number, string])[]) =>
  pairs.map(([code, value]) => `${String(code)}\n${value}`).join("\r\n");

describe("readDxfPairs", () => {
  it("lit les paires, en ignorant les espaces et les lignes vides finales", () => {
    expect(readDxfPairs("  0\nSECTION\n 2\n ENTITIES \n\n\n")).toEqual([
      { code: 0, value: "SECTION" },
      { code: 2, value: "ENTITIES" },
    ]);
  });

  it("refuse un DXF binaire, tronqué ou à code de groupe invalide", () => {
    expect(shapeErrorOf(() => readDxfPairs("AutoCAD Binary DXF\r\n\x1a\0"))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
    });
    expect(shapeErrorOf(() => readDxfPairs("0\nSECTION\n2"))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
    });
    expect(shapeErrorOf(() => readDxfPairs("0\nSECTION\nx\nENTITIES"))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
      details: { line: 3 },
    });
  });
});

describe("readDxf", () => {
  it("lit l'unité de l'en-tête et les entités, sans les blocs", () => {
    const drawing = readDxf(
      dxf(
        [999, "commentaire"],
        [0, "SECTION"],
        [2, "HEADER"],
        [9, "$ACADVER"],
        [1, "AC1009"],
        [9, "$INSUNITS"],
        [70, "4"],
        [0, "ENDSEC"],
        [0, "SECTION"],
        [2, "BLOCKS"],
        [0, "LINE"],
        [0, "ENDSEC"],
        [0, "SECTION"],
        [2, "ENTITIES"],
        [0, "LINE"],
        [8, "0"],
        [10, "1"],
        [0, "POLYLINE"],
        [70, "1"],
        [0, "VERTEX"],
        [10, "0"],
        [0, "VERTEX"],
        [10, "5"],
        [0, "SEQEND"],
        [0, "VERTEX"],
        [10, "9"],
        [0, "ENDSEC"],
        [0, "EOF"],
      ),
      100,
    );
    expect(drawing.units).toBe(4);
    expect(drawing.entities.map(({ type, vertices }) => [type, vertices.length])).toEqual([
      ["LINE", 0],
      ["POLYLINE", 2],
      ["VERTEX", 0],
    ]);
    expect(drawing.entities[0]?.pairs).toEqual([
      { code: 8, value: "0" },
      { code: 10, value: "1" },
    ]);
  });

  it("ignore une unité sans valeur et des paires orphelines", () => {
    const drawing = readDxf(
      dxf(
        [0, "SECTION"],
        [2, "HEADER"],
        [9, "$INSUNITS"],
        [0, "ENDSEC"],
        [0, "SECTION"],
        [2, "ENTITIES"],
        [8, "x"],
      ),
      100,
    );
    expect(drawing).toEqual({ units: undefined, entities: [] });
    expect(readDxf(dxf([0, "SECTION"], [2, "ENTITIES"]), 10).units).toBeUndefined();
  });

  it("refuse un fichier sans section ENTITIES, ou au-delà du nombre d'entités", () => {
    expect(shapeErrorOf(() => readDxf(dxf([0, "EOF"]), 10))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
    });
    expect(shapeErrorOf(() => readDxf(dxf([0, "SECTION"]), 10))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
    });
    const many = dxf([0, "SECTION"], [2, "ENTITIES"], [0, "LINE"], [0, "LINE"], [0, "LINE"]);
    expect(shapeErrorOf(() => readDxf(many, 2))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
      details: { maxEntities: 2 },
    });
  });
});
