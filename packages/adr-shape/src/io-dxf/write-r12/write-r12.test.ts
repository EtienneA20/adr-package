import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { readDxf, readDxfPairs } from "../dxf-reader";
import { layerNames, writeR12 } from "./write-r12";

describe("writeR12", () => {
  it("déclare le calque « 0 » puis chaque calque une fois", () => {
    const shapes = [{ kind: "circle", center: vec2(0, 0), radius: 1 }] as const;
    expect(
      layerNames([
        { layer: "A", shapes },
        { layer: "A", shapes },
        { layer: "0", shapes },
        { layer: "B", shapes },
      ]),
    ).toEqual(["0", "A", "B"]);
  });

  it("écrit l'en-tête R12 en millimètres, les calques et les entités", () => {
    const text = writeR12(
      [
        {
          layer: "Plaque",
          shapes: [
            { kind: "circle", center: vec2(5, 5), radius: 2 },
            {
              kind: "polyline",
              closed: true,
              vertices: [
                { position: vec2(0, 0), bulge: 0 },
                { position: vec2(10, 0), bulge: 1 },
                { position: vec2(10, 10), bulge: 0 },
              ],
            },
            { kind: "polyline", closed: false, vertices: [] },
          ],
        },
      ],
      3,
    );
    const pairs = readDxfPairs(text);
    expect(pairs.slice(0, 8).map(({ value }) => value)).toEqual([
      "SECTION",
      "HEADER",
      "$ACADVER",
      "AC1009",
      "$INSUNITS",
      "4",
      "ENDSEC",
      "SECTION",
    ]);
    expect(pairs.filter(({ code, value }) => code === 0 && value === "LAYER")).toHaveLength(2);
    const { units, entities } = readDxf(text, 100);
    expect(units).toBe(4);
    expect(entities.map(({ type }) => type)).toEqual(["CIRCLE", "POLYLINE", "POLYLINE"]);
    expect(entities[1]?.vertices).toHaveLength(3);
    expect(entities[1]?.pairs).toContainEqual({ code: 70, value: "1" });
    expect(entities[1]?.vertices[1]?.pairs).toContainEqual({ code: 42, value: "1" });
    expect(entities[1]?.vertices[0]?.pairs.some(({ code }) => code === 42)).toBe(false);
    expect(entities[2]?.pairs).toContainEqual({ code: 70, value: "0" });
    expect(text.endsWith("0\nEOF\n")).toBe(true);
  });
});
