import { describe, expect, it } from "vitest";

import {
  createCirclePath,
  createContour,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
import { createPart } from "../../document";
import { vec2 } from "../../vector";
import {
  EEdgeFace,
  EEdgeProfileKind,
  ESectionInterpolation,
  createExtrusion,
  createLoft,
} from "../../volume";
import { surfaceHeightsAt } from "./surface-heights";

const PLATE = createPart(
  createContour(createRectanglePath(vec2(0, 0), 60, 40), [createCirclePath(vec2(20, 20), 6)]),
  {
    volume: createExtrusion(4, [
      { id: "r", faces: EEdgeFace.BOTH, profile: { kind: EEdgeProfileKind.ROUNDED, radius: 1 } },
    ]),
  },
);
const BAR = createContour(createRectanglePath(vec2(0, -10), 100, 20));
const BOX = createRectanglePath(vec2(-5, 0), 10, 8);
const TRIANGLE = createPolylinePath([vec2(0, 8), vec2(-5, 0), vec2(5, 0)]);

/**
 * Barre portant un loft linéaire d'une section à une autre.
 *
 * @param end - Section d'arrivée.
 * @param offset - Décalage selon z.
 * @returns La pièce.
 */
function bar(end = BOX, offset = 1) {
  const volume = createLoft(
    { from: vec2(5, 0), to: vec2(95, 0) },
    [
      { position: 0, path: BOX },
      { position: 1, path: end },
    ],
    ESectionInterpolation.LINEAR,
    offset,
  );
  return createPart(BAR, { volume });
}

describe("surfaceHeightsAt", () => {
  it("donne les cotes d'une plaque, profils de bord compris", () => {
    expect(surfaceHeightsAt(PLATE, vec2(40, 20))).toEqual({ top: 2, bottom: -2 });
    const edge = surfaceHeightsAt(PLATE, vec2(1e-9, 20));
    expect(edge?.top).toBeLessThan(2);
  });

  it("ne donne rien hors de la matière d'une plaque", () => {
    expect(surfaceHeightsAt(PLATE, vec2(80, 20))).toBeUndefined();
    expect(surfaceHeightsAt(PLATE, vec2(20, 20))).toBeUndefined();
  });

  it("donne les cotes d'un loft, décalage compris", () => {
    const heights = surfaceHeightsAt(bar(), vec2(50, 3));
    expect(heights?.top).toBeCloseTo(9, 9);
    expect(heights?.bottom).toBeCloseTo(1, 9);
    expect(surfaceHeightsAt(bar(BOX, 0), vec2(50, 3))?.bottom).toBeCloseTo(0, 9);
  });

  it("ne donne rien avant ou après les sections d'un loft", () => {
    expect(surfaceHeightsAt(bar(), vec2(2, 0))).toBeUndefined();
    expect(surfaceHeightsAt(bar(), vec2(97, 0))).toBeUndefined();
  });

  it("ne donne rien là où la section interpolée n'atteint pas le bord", () => {
    expect(surfaceHeightsAt(bar(TRIANGLE), vec2(50, 9.96), { sectionSamples: 36 })).toBeUndefined();
    expect(surfaceHeightsAt(bar(TRIANGLE), vec2(50, 0))?.top).toBeGreaterThan(1);
  });
});
