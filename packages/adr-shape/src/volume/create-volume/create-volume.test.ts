import { describe, expect, it } from "vitest";

import { createPolylinePath, createRectanglePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { EEdgeFace } from "../edge-face";
import { EEdgeProfileKind } from "../edge-profile-kind";
import type { IEdgeTreatment } from "../part-volume";
import { ESectionInterpolation } from "../section-interpolation";
import { EVolumeKind } from "../volume-kind";
import { createExtrusion, createLoft } from "./create-volume";

const rounded: IEdgeTreatment = {
  id: "round",
  faces: EEdgeFace.BOTH,
  profile: { kind: EEdgeProfileKind.ROUNDED, radius: 2 },
};
const axis = { from: vec2(0, 0), to: vec2(100, 0) };
const section = (position: number) => ({
  position,
  path: createRectanglePath(vec2(-9, -10), 18, 20),
});

describe("createExtrusion", () => {
  it("crée une plaque sans traitement ni décalage par défaut", () => {
    expect(createExtrusion(6)).toEqual({ kind: EVolumeKind.EXTRUSION, thickness: 6, edges: [] });
  });

  it("garde les traitements et un décalage non nul", () => {
    expect(createExtrusion(6, [rounded], 2)).toEqual({
      kind: EVolumeKind.EXTRUSION,
      thickness: 6,
      offset: 2,
      edges: [rounded],
    });
  });

  it("refuse une épaisseur nulle ou un décalage infini", () => {
    expect(() => createExtrusion(0)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => createExtrusion(2, [], Number.NaN)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("refuse deux traitements de même identifiant", () => {
    expect(() => createExtrusion(6, [rounded, rounded])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }),
    );
  });
});

describe("createLoft", () => {
  it("crée un loft lissé par défaut", () => {
    const sections = [section(0), section(1)];
    expect(createLoft(axis, sections)).toEqual({
      kind: EVolumeKind.LOFT,
      axis,
      sections,
      interpolation: ESectionInterpolation.SMOOTH,
    });
  });

  it("garde l'interpolation et le décalage demandés", () => {
    const loft = createLoft(axis, [section(0), section(0.5), section(1)], "linear", -3);
    expect(loft.interpolation).toBe(ESectionInterpolation.LINEAR);
    expect(loft.offset).toBe(-3);
  });

  it("refuse un axe nul, une seule section ou des positions non croissantes", () => {
    expect(() =>
      createLoft({ from: vec2(1, 1), to: vec2(1, 1) }, [section(0), section(1)]),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
    expect(() => createLoft(axis, [section(0)])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => createLoft(axis, [section(0.5), section(0.5)])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => createLoft(axis, [section(-0.1), section(1)])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => createLoft(axis, [section(0), section(1.5)])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("refuse une section ouverte ou un décalage infini", () => {
    const open = {
      position: 1,
      path: createPolylinePath([vec2(0, 0), vec2(1, 1)], { closed: false }),
    };
    expect(() => createLoft(axis, [section(0), open])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => createLoft(axis, [section(0), section(1)], "linear", Infinity)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
