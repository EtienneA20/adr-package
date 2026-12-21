import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { contourArea, EOrientation, pathOrientation } from "../../measure";
import { dxfText, shapeErrorOf, type DxfTestPair } from "../../test-utils";
import { ELengthUnit } from "../../units";
import { EDxfImportWarningCode } from "../dxf-import-warning-code";
import { importDxf } from "./import-dxf";

type Entity = readonly [string, readonly DxfTestPair[]];

const line = (
  from: readonly [number, number],
  to: readonly [number, number],
  layer = "Découpe",
): Entity => [
  "LINE",
  [
    [8, layer],
    [10, from[0]],
    [20, from[1]],
    [11, to[0]],
    [21, to[1]],
  ],
];

const circle = (x: number, y: number, radius: number, layer = "Découpe"): Entity => [
  "CIRCLE",
  [
    [8, layer],
    [10, x],
    [20, y],
    [40, radius],
  ],
];

/** Carré de 100 mm en quatre segments, dans le désordre et pour moitié à l'envers. */
const square: readonly Entity[] = [
  line([100, 100], [100, 0]),
  line([0, 0], [100, 0]),
  line([0, 100], [0, 0]),
  line([0, 100], [100, 100]),
];

const EMPTY = { anchors: [], closed: true };

/**
 * Vérifie une aire mesurée sur le tracé aplati (à 0,01 mm près sur le bord) : l'écart admis
 * est proportionnel au périmètre.
 */
const expectArea = (actual: number, expected: number, perimeter: number) => {
  expect(Math.abs(actual - expected)).toBeLessThan(perimeter * 0.01);
};

const codes = (text: string, options = {}) =>
  importDxf(text, options).warnings.map(({ code }) => code);

describe("importDxf", () => {
  it("chaîne les segments d'un calque en contour, avec son trou, orienté et nommé", () => {
    const { document, warnings } = importDxf(dxfText([...square, circle(50, 50, 10)], 4));
    expect(warnings).toEqual([]);
    expect(document.parts).toHaveLength(1);
    const [part] = document.parts;
    const outer = part?.contour.outer ?? EMPTY;
    const hole = part?.contour.holes[0] ?? EMPTY;
    expect(part?.name).toBe("Découpe");
    expect(part?.contour.holes).toHaveLength(1);
    expect(pathOrientation(outer)).toBe(EOrientation.COUNTERCLOCKWISE);
    expect(pathOrientation(hole)).toBe(EOrientation.CLOCKWISE);
    expectArea(contourArea({ outer, holes: [hole] }), 10_000 - Math.PI * 100, 20 * Math.PI);
    expect(hole.anchors.every(({ arc }) => arc)).toBe(true);
  });

  it("garde le nom par défaut pour le calque « 0 » et donne des identifiants du générateur", () => {
    let count = 0;
    const { document } = importDxf(dxfText([circle(0, 0, 5, "0")], 4), {
      createId: () => `id-${String((count += 1))}`,
    });
    const [part] = document.parts;
    expect(part?.name).not.toBe("0");
    expect(part?.id).toMatch(/^id-\d+$/);
    expect(part?.contour.outer.anchors.every(({ id }) => id.startsWith("id-"))).toBe(true);
  });

  it("ne chaîne pas des segments de calques différents", () => {
    const mixed = square.map((entity, index): Entity =>
      index === 0 ? line([100, 100], [100, 0], "Autre") : entity,
    );
    const { document, warnings } = importDxf(dxfText(mixed, 4));
    expect(document.parts).toEqual([]);
    expect(warnings).toEqual([
      {
        code: EDxfImportWarningCode.OPEN_CHAIN_IGNORED,
        message:
          "2 suite(s) d'entités non fermée(s), ignorée(s) : seules les formes fermées font des pièces.",
      },
    ]);
  });

  it("convertit les unités déclarées, ou celle des options avec un avertissement", () => {
    const area = (text: string, options = {}) => {
      const [part] = importDxf(text, options).document.parts;
      return contourArea(part?.contour ?? { outer: EMPTY, holes: [] });
    };
    expectArea(area(dxfText([circle(0, 0, 1)], 1)), Math.PI * 25.4 ** 2, 2 * Math.PI * 25.4);
    expectArea(
      area(dxfText([circle(0, 0, 1)], 0), { unit: ELengthUnit.CENTIMETER }),
      Math.PI * 100,
      20 * Math.PI,
    );
    expectArea(area(dxfText([circle(0, 0, 1)])), Math.PI, 2 * Math.PI);
    expect(codes(dxfText([circle(0, 0, 1)]))).toEqual([EDxfImportWarningCode.UNKNOWN_UNIT]);
    expect(codes(dxfText([circle(0, 0, 1)], 4))).toEqual([]);
  });

  it("signale une seule fois chaque code par type d'entité, avec la première entité", () => {
    const text = dxfText(
      [["TEXT", [[5, "1A"]]], ["TEXT", [[5, "1B"]]], ["INSERT", []], circle(0, 0, 1)],
      4,
    );
    expect(importDxf(text).warnings).toEqual([
      {
        code: EDxfImportWarningCode.UNSUPPORTED_ENTITY,
        message: "Entité TEXT non prise en charge, ignorée.",
        entity: "TEXT #1A",
      },
      {
        code: EDxfImportWarningCode.BLOCK_IGNORED,
        message: "Bloc ignoré : exploser les blocs avant l'export.",
        entity: "INSERT",
      },
    ]);
  });

  it("lit une rainure en LWPOLYLINE à renflements avec ses origines d'arc", () => {
    const slot: Entity = [
      "LWPOLYLINE",
      [
        [70, 1],
        [10, 0],
        [20, 0],
        [10, 40],
        [20, 0],
        [42, 1],
        [10, 40],
        [20, 10],
        [10, 0],
        [20, 10],
        [42, 1],
      ],
    ];
    const [part] = importDxf(dxfText([slot], 4)).document.parts;
    const outer = part?.contour.outer ?? { anchors: [], closed: true };
    expectArea(contourArea({ outer, holes: [] }), 400 + Math.PI * 25, 80 + 10 * Math.PI);
    expect(outer.anchors.some(({ arc }) => arc)).toBe(true);
  });

  it("refuse un fichier trop gros, trop d'entités ou un DXF illisible", () => {
    const text = dxfText([circle(0, 0, 1), circle(5, 5, 1)], 4);
    expect(shapeErrorOf(() => importDxf(text, { maxBytes: 10 }))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
      details: { maxBytes: 10 },
    });
    expect(shapeErrorOf(() => importDxf("é".repeat(8), { maxBytes: 10 }))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
    });
    expect(shapeErrorOf(() => importDxf(text, { maxEntities: 1 }))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
      details: { maxEntities: 1 },
    });
    expect(shapeErrorOf(() => importDxf("0\nEOF\n"))).toMatchObject({
      code: EShapeErrorCode.INVALID_DXF,
    });
  });

  it("refuse une option invalide", () => {
    for (const options of [
      { tolerance: 0 },
      { joinTolerance: -1 },
      { unit: "furlong" as ELengthUnit },
      { maxBytes: 1.5 },
      { maxEntities: 0 },
    ]) {
      expect(shapeErrorOf(() => importDxf("", options))).toMatchObject({
        code: EShapeErrorCode.INVALID_ARGUMENT,
      });
    }
  });

  it("reconstruit un polygone étoilé découpé en segments mélangés et retournés", async () => {
    await fc.assert(
      fc.property(
        fc.array(
          fc.tuple(
            fc.integer({ min: 10, max: 50 }),
            fc.boolean(),
            fc.double({ min: 0, max: 1, noNaN: true }),
          ),
          {
            minLength: 3,
            maxLength: 12,
          },
        ),
        (sides) => {
          const points = sides.map(([radius], index) => {
            const angle = (2 * Math.PI * index) / sides.length;
            return [radius * Math.cos(angle), radius * Math.sin(angle)] as const;
          });
          const entities = sides
            .map(([, reversed, key], index) => {
              const from = points[index] ?? [0, 0];
              const to = points[(index + 1) % points.length] ?? [0, 0];
              return { key, entity: reversed ? line(to, from) : line(from, to) };
            })
            .sort((a, b) => a.key - b.key)
            .map(({ entity }) => entity);
          const shoelace = points.reduce((sum, [x, y], index) => {
            const [nx, ny] = points[(index + 1) % points.length] ?? [0, 0];
            return sum + (x * ny - nx * y) / 2;
          }, 0);
          const { document } = importDxf(dxfText(entities, 4));
          expect(document.parts).toHaveLength(1);
          const outer = document.parts[0]?.contour.outer ?? { anchors: [], closed: true };
          expect(outer.anchors).toHaveLength(points.length);
          expect(contourArea({ outer, holes: [] })).toBeCloseTo(shoelace, 6);
        },
      ),
    );
  });

  it.each([
    ["une coordonnée démesurée", circle(1e15, 0, 5)],
    ["un rayon démesuré", circle(0, 0, 1e15)],
    ["un cercle dont seul le bord dépasse la limite", circle(9e5, 0, 5e5)],
  ] satisfies [string, Entity][])("ignore et signale %s", (_, entity) => {
    const { document, warnings } = importDxf(dxfText([entity]));
    expect(document.parts).toEqual([]);
    expect(warnings.map(({ code }) => code)).toContain(EDxfImportWarningCode.OUT_OF_RANGE);
  });
});
