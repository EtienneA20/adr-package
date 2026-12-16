import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { EEdgeFace, EEdgeProfileKind } from "../../volume";
import { edgeProfileCurve, edgeProfileDepth } from "./edge-profile-depth";

const GRIND = {
  kind: EEdgeProfileKind.FLAT,
  width: 20,
  edgeThickness: 0.4,
  microBevel: { width: 1, angle: 0.5 },
} as const;
const ROUNDED = { kind: EEdgeProfileKind.ROUNDED, radius: 3 } as const;

describe("edgeProfileDepth", () => {
  it("donne la profondeur retirée à une distance du bord", () => {
    expect(edgeProfileDepth(ROUNDED, 0, 6, EEdgeFace.BOTH)).toBe(3);
    expect(edgeProfileDepth(ROUNDED, 5, 6, EEdgeFace.BOTH)).toBe(0);
    expect(
      edgeProfileDepth({ ...GRIND, microBevel: undefined }, 10, 4, EEdgeFace.BOTH),
    ).toBeCloseTo(0.9, 12);
  });

  it("refuse une épaisseur nulle ou une distance négative", () => {
    expect(() => edgeProfileDepth(ROUNDED, 0, 0, EEdgeFace.TOP)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => edgeProfileDepth(ROUNDED, -1, 6, EEdgeFace.TOP)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});

describe("edgeProfileCurve", () => {
  it("échantillonne le profil régulièrement jusqu'à sa largeur", () => {
    const points = edgeProfileCurve(ROUNDED, 6, EEdgeFace.BOTH, 4);
    expect(points.map(({ x }) => x)).toEqual([0, 0.75, 1.5, 2.25, 3]);
    expect(points[0]).toEqual({ x: 0, y: 3 });
    expect(points.at(-1)).toEqual({ x: 3, y: 0 });
  });

  it("insère les ruptures de pente sans doublon", () => {
    const points = edgeProfileCurve(GRIND, 4, EEdgeFace.BOTH, 4);
    expect(points.map(({ x }) => x)).toEqual([0, 1, 5, 10, 15, 20]);
    expect(edgeProfileCurve(GRIND, 4, EEdgeFace.BOTH)).toHaveLength(66);
  });

  it("refuse une épaisseur nulle ou un nombre d'intervalles invalide", () => {
    expect(() => edgeProfileCurve(ROUNDED, 0, EEdgeFace.TOP)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    for (const samples of [0, 1.5]) {
      expect(() => edgeProfileCurve(ROUNDED, 6, EEdgeFace.TOP, samples)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });
});
