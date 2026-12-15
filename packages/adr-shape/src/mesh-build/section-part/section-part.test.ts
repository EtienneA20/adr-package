import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { polygonArea } from "../../polygon";
import { vec2 } from "../../vector";
import { createExtrusion } from "../../volume";
import { sectionPart } from "./section-part";

const PLATE = createPart(
  createContour(createRectanglePath(vec2(0, 0), 60, 40), [createCirclePath(vec2(20, 20), 6)]),
  { volume: createExtrusion(4) },
);

describe("sectionPart", () => {
  it("coupe la plaque de part et d'autre du trou", () => {
    const { polygons } = sectionPart(PLATE, { from: vec2(-10, 20), to: vec2(70, 20) });
    expect(polygons).toHaveLength(2);
    const areas = polygons.map((polygon) => polygonArea(polygon)).sort((a, b) => a - b);
    expect(areas[0]).toBeCloseTo(14 * 4, 1);
    expect(areas[1]).toBeCloseTo(34 * 4, 1);
    const xs = polygons.flat().map(({ x }) => x);
    expect(Math.min(...xs)).toBeCloseTo(10, 5);
    expect(Math.max(...xs)).toBeCloseTo(70, 5);
  });

  it("ne donne aucun polygone hors de la pièce", () => {
    expect(sectionPart(PLATE, { from: vec2(0, 50), to: vec2(1, 50) }).polygons).toEqual([]);
  });

  it("refuse une droite de longueur nulle", () => {
    expect(() => sectionPart(PLATE, { from: vec2(1, 1), to: vec2(1, 1) })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
