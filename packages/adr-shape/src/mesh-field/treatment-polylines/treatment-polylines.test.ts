import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createPolylinePath } from "../../create";
import { vec2 } from "../../vector";
import { EEdgeFace, EEdgeProfileKind, type IEdgeTreatment } from "../../volume";
import { treatmentPolylines } from "./treatment-polylines";

const outer = createPolylinePath([vec2(0, 0), vec2(100, 0), vec2(100, 40), vec2(0, 40)], {
  createId: (() => {
    let next = 0;
    return () => `o${String(next++)}`;
  })(),
});
const hole = createCirclePath(vec2(50, 20), 5);
const part = {
  contour: createContour(outer, [hole]),
  edgeRanges: [
    { name: "bottom", start: { anchorId: "o0", t: 0.25 }, end: { anchorId: "o1", t: 0.5 } },
    { name: "wrap", start: { anchorId: "o3", t: 0.5 }, end: { anchorId: "o0", t: 0.5 } },
    { name: "long", start: { anchorId: "o0", t: 0.5 }, end: { anchorId: "o2", t: 0.5 } },
  ],
};

/**
 * Traitement de test.
 *
 * @param edgeRanges - Plages visées.
 * @returns Le traitement.
 */
function treatment(edgeRanges?: readonly string[]): IEdgeTreatment {
  return {
    id: "t",
    ...(edgeRanges ? { edgeRanges } : {}),
    faces: EEdgeFace.BOTH,
    profile: { kind: EEdgeProfileKind.ROUNDED, radius: 1 },
  };
}

describe("treatmentPolylines", () => {
  it("prend tout le pourtour sans plage nommée", () => {
    const polylines = treatmentPolylines(part, treatment(), 0.01);
    expect(polylines).toHaveLength(2);
    expect(polylines.every(({ closed }) => closed)).toBe(true);
  });

  it("découpe une plage entre ses deux positions", () => {
    const [bottom] = treatmentPolylines(part, treatment(["bottom"]), 0.01);
    // Segment droit sans poignées : x(0,25) = 100 × (3t² − 2t³) = 15,625.
    expect(bottom).toEqual({
      points: [vec2(15.625, 0), vec2(100, 0), vec2(100, 20)],
      closed: false,
    });
  });

  it("passe par la fermeture quand la fin précède le début et ignore une plage absente", () => {
    const polylines = treatmentPolylines(part, treatment(["wrap", "absente"]), 0.01);
    expect(polylines).toEqual([{ points: [vec2(0, 20), vec2(0, 0), vec2(50, 0)], closed: false }]);
  });

  it("ordonne les points d'une plage qui couvre plusieurs segments", () => {
    const [long] = treatmentPolylines(part, treatment(["long"]), 0.01);
    expect(long?.points).toEqual([vec2(50, 0), vec2(100, 0), vec2(100, 40), vec2(50, 40)]);
  });
});
