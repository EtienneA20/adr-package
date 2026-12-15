import { describe, expect, it } from "vitest";

import { EEdgeProfileKind } from "../../volume";
import { DEFAULT_MICRO_BEVEL, defaultProfile } from "./profile-defaults";

describe("defaultProfile", () => {
  it("propose des valeurs à l'échelle de l'épaisseur, arrondies au centième", () => {
    expect(defaultProfile(EEdgeProfileKind.FLAT, 3.333)).toEqual({
      kind: EEdgeProfileKind.FLAT,
      width: 10,
      edgeThickness: 0.33,
    });
    expect(defaultProfile(EEdgeProfileKind.BEVEL, 4)).toEqual({
      kind: EEdgeProfileKind.BEVEL,
      width: 1,
      height: 1,
    });
    expect(defaultProfile(EEdgeProfileKind.CONCAVE, 4)).toEqual({
      kind: EEdgeProfileKind.CONCAVE,
      width: 12,
      edgeThickness: 0.4,
      radius: 24,
    });
    expect(defaultProfile(EEdgeProfileKind.CONVEX, 4)).toEqual({
      kind: EEdgeProfileKind.CONVEX,
      width: 12,
      edgeThickness: 0.4,
      bulge: 0.5,
    });
    expect(defaultProfile(EEdgeProfileKind.ROUNDED, 4)).toEqual({
      kind: EEdgeProfileKind.ROUNDED,
      radius: 1,
    });
  });

  it("propose un micro-biseau de 0,5 mm à 20°", () => {
    expect(DEFAULT_MICRO_BEVEL.width).toBe(0.5);
    expect((DEFAULT_MICRO_BEVEL.angle * 180) / Math.PI).toBeCloseTo(20, 9);
  });
});
