import { describe, expect, it } from "vitest";

import { createPolylinePath, createRectanglePath } from "../../create";
import { vec2 } from "../../vector";
import {
  createExtrusion,
  createLoft,
  EEdgeFace,
  EEdgeProfileKind,
  ESectionInterpolation,
  type EdgeProfile,
} from "../../volume";
import { edgeProfileSchema, partVolumeSchema } from "./volume-schema";

const curve = createPolylinePath([vec2(0, 1), vec2(1, 0)], { closed: false });

/** Un profil de chaque préréglage. */
const PROFILES: readonly EdgeProfile[] = [
  {
    kind: EEdgeProfileKind.FLAT,
    width: 20,
    edgeThickness: 0.3,
    microBevel: { width: 0.5, angle: 0.35 },
  },
  { kind: EEdgeProfileKind.BEVEL, width: 1, height: 1 },
  { kind: EEdgeProfileKind.CONCAVE, width: 20, edgeThickness: 0.3, radius: 120 },
  { kind: EEdgeProfileKind.CONVEX, width: 10, edgeThickness: 1, bulge: 0.5 },
  { kind: EEdgeProfileKind.ROUNDED, radius: 3 },
  { kind: EEdgeProfileKind.CUSTOM, width: 8, depth: 1, curve },
];

describe("edgeProfileSchema", () => {
  it.each(PROFILES.map((profile) => [profile.kind, profile] as const))(
    "accepte le profil %s",
    (_kind, profile) => {
      expect(edgeProfileSchema.parse(profile)).toEqual(profile);
    },
  );

  it("refuse un préréglage inconnu ou une valeur négative", () => {
    expect(edgeProfileSchema.safeParse({ kind: "spiral", radius: 1 }).success).toBe(false);
    expect(edgeProfileSchema.safeParse({ kind: "rounded", radius: -1 }).success).toBe(false);
    expect(
      edgeProfileSchema.safeParse({ kind: "convex", width: 1, edgeThickness: 0, bulge: 2 }).success,
    ).toBe(false);
  });
});

describe("partVolumeSchema", () => {
  it("accepte une plaque avec traitements et décalage", () => {
    const volume = createExtrusion(
      6,
      PROFILES.map((profile, index) => ({
        id: `t${String(index)}`,
        faces: EEdgeFace.TOP,
        profile,
        ...(index === 0 ? { edgeRanges: ["edge"] } : {}),
      })),
      1.5,
    );
    expect(partVolumeSchema.parse(volume)).toEqual(volume);
  });

  it("accepte un loft", () => {
    const section = (position: number) => ({
      position,
      path: createRectanglePath(vec2(-9, -10), 18, 20),
    });
    const volume = createLoft(
      { from: vec2(0, 0), to: vec2(100, 0) },
      [section(0), section(1)],
      ESectionInterpolation.LINEAR,
    );
    expect(partVolumeSchema.parse(volume)).toEqual(volume);
  });

  it("refuse une épaisseur nulle, un loft à une section ou une nature inconnue", () => {
    expect(partVolumeSchema.safeParse({ kind: "extrusion", thickness: 0, edges: [] }).success).toBe(
      false,
    );
    const lonely = {
      kind: "loft",
      axis: { from: vec2(0, 0), to: vec2(1, 0) },
      sections: [{ position: 0, path: createRectanglePath(vec2(0, 0), 1, 1) }],
      interpolation: "linear",
    };
    expect(partVolumeSchema.safeParse(lonely).success).toBe(false);
    expect(partVolumeSchema.safeParse({ kind: "sphere" }).success).toBe(false);
  });
});
