import { describe, expect, it } from "vitest";

import { createRectanglePath, createContour } from "../../create";
import { createPart } from "../../document";
import { vec2 } from "../../vector";
import { EEdgeFace, EEdgeProfileKind, createExtrusion, type IEdgeTreatment } from "../../volume";
import { resolveMeshOptions } from "../resolved-options";
import { createHeightField } from "./height-field";

const PART = createPart(createContour(createRectanglePath(vec2(0, 0), 100, 50)));
const OPTIONS = resolveMeshOptions({}, 100);

/**
 * Champ de hauteurs d'une plaque de 4 mm traitée.
 *
 * @param edges - Traitements.
 * @param offset - Décalage.
 * @returns Le champ.
 */
function field(edges: readonly IEdgeTreatment[], offset = 0) {
  return createHeightField(PART, createExtrusion(4, edges, offset), OPTIONS);
}

describe("createHeightField", () => {
  it("donne l'épaisseur symétrique autour du décalage loin des bords", () => {
    expect(field([], 1).sample(50, 25)).toEqual({
      top: 3,
      bottom: -1,
      clearance: Infinity,
      topDepth: 0,
      bottomDepth: 0,
      topTreatment: undefined,
      bottomTreatment: undefined,
    });
  });

  it("creuse la face touchée par un profil près du bord", () => {
    const rounded = { kind: EEdgeProfileKind.ROUNDED, radius: 2 } as const;
    const top = field([{ id: "r", faces: EEdgeFace.TOP, profile: rounded }]);
    const sample = top.sample(1, 25);
    expect(sample.top).toBeCloseTo(2 - (2 - Math.sqrt(3)), 12);
    expect(sample).toMatchObject({ bottom: -2, topTreatment: "r", bottomTreatment: undefined });
    expect(top.sample(50, 25).clearance).toBe(Infinity);
    expect(top.sample(2.1, 25).clearance).toBeCloseTo(0.1, 12);
    const bevel = { kind: EEdgeProfileKind.BEVEL, width: 1, height: 1 } as const;
    const bottom = field([{ id: "b", faces: EEdgeFace.BOTTOM, profile: bevel }]);
    expect(bottom.sample(0.5, 25)).toMatchObject({ top: 2, bottom: -1.5, bottomTreatment: "b" });
    expect(bottom.creases).toHaveLength(1);
    expect(bottom.treatments.map(({ id }) => id)).toEqual(["b"]);
  });

  it("garde le plus profond de deux profils qui se recouvrent", () => {
    const deep = { kind: EEdgeProfileKind.BEVEL, width: 4, height: 1.5 } as const;
    const shallow = { kind: EEdgeProfileKind.BEVEL, width: 4, height: 0.5 } as const;
    const both = field([
      { id: "shallow", faces: EEdgeFace.TOP, profile: shallow },
      { id: "deep", faces: EEdgeFace.TOP, profile: deep },
    ]);
    expect(both.sample(0, 25)).toMatchObject({ top: 0.5, topTreatment: "deep" });
  });

  it("borne l'amincissement à l'épaisseur plancher", () => {
    const grind = { kind: EEdgeProfileKind.FLAT, width: 10, edgeThickness: 0 } as const;
    const sample = field([{ id: "g", faces: EEdgeFace.BOTH, profile: grind }]).sample(0, 25);
    expect(sample.top - sample.bottom).toBeCloseTo(OPTIONS.minThickness, 12);
    expect(sample.top).toBeCloseTo(-sample.bottom, 12);
  });
});
