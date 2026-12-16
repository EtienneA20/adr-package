import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { readDxf, readDxfPairs } from "../dxf-reader";
import { writeR2000 } from "./write-r2000";

const text = writeR2000(
  [
    {
      layer: "Plaque",
      shapes: [
        { kind: "circle", center: vec2(5, 5), radius: 2 },
        {
          kind: "polyline",
          closed: false,
          vertices: [
            { position: vec2(0, 0), bulge: 0.5 },
            { position: vec2(10, 0), bulge: 0 },
          ],
        },
        {
          kind: "spline",
          controls: [
            vec2(10, 0),
            vec2(12, 3),
            vec2(8, 6),
            vec2(10, 10),
            vec2(12, 14),
            vec2(4, 12),
            vec2(0, 0),
          ],
        },
      ],
    },
    { layer: "Trou", shapes: [{ kind: "polyline", closed: true, vertices: [] }] },
  ],
  6,
);
const pairs = readDxfPairs(text);

describe("writeR2000", () => {
  it("écrit les sections d'un DXF R2000 dans l'ordre", () => {
    const sections = pairs
      .filter((_, index) => pairs[index - 1]?.value === "SECTION")
      .map(({ value }) => value);
    expect(sections).toEqual(["HEADER", "CLASSES", "TABLES", "BLOCKS", "ENTITIES", "OBJECTS"]);
    expect(pairs).toContainEqual({ code: 1, value: "AC1015" });
    const tables = pairs
      .filter((_, index) => pairs[index - 1]?.value === "TABLE")
      .map(({ value }) => value);
    expect(tables).toEqual([
      "VPORT",
      "LTYPE",
      "LAYER",
      "STYLE",
      "VIEW",
      "UCS",
      "APPID",
      "DIMSTYLE",
      "BLOCK_RECORD",
    ]);
  });

  it("donne à chaque objet un handle unique, sous le premier handle libre", () => {
    const handles = pairs
      .filter(
        ({ code }, index) =>
          (code === 5 || code === 105) && pairs[index - 1]?.value !== "$HANDSEED",
      )
      .map(({ value }) => parseInt(value, 16));
    expect(new Set(handles).size).toBe(handles.length);
    const seed = pairs[pairs.findIndex(({ value }) => value === "$HANDSEED") + 1]?.value ?? "0";
    expect(Math.max(...handles)).toBeLessThan(parseInt(seed, 16));
  });

  it("écrit les entités de l'espace objet, une spline bloquée à nœuds triples", () => {
    const { units, entities } = readDxf(text, 100);
    expect(units).toBe(4);
    expect(entities.map(({ type }) => type)).toEqual([
      "CIRCLE",
      "LWPOLYLINE",
      "SPLINE",
      "LWPOLYLINE",
    ]);
    const spline = entities[2]?.pairs ?? [];
    expect(spline.filter(({ code }) => code === 40).map(({ value }) => Number(value))).toEqual([
      0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2,
    ]);
    expect(spline).toContainEqual({ code: 73, value: "7" });
    expect(entities[1]?.pairs).toContainEqual({ code: 42, value: "0.5" });
    expect(entities[3]?.pairs).toContainEqual({ code: 70, value: "1" });
    const owners = new Set(
      entities.map(({ pairs: entity }) => entity.find(({ code }) => code === 330)?.value),
    );
    expect(owners.size).toBe(1);
  });
});
