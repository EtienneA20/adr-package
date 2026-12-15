import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath, createRectanglePath } from "../../create";
import { vec2 } from "../../vector";
import {
  createExtrusion,
  createLoft,
  EEdgeFace,
  EEdgeProfileKind,
  EVolumeKind,
  type EdgeProfile,
  type IEdgeTreatment,
  type PartVolume,
} from "../../volume";
import { createPart } from "../create-part";
import type { IPart } from "../part";
import { validatePartVolume } from "./volume-issues";

const outer = createRectanglePath(vec2(0, 0), 100, 40);
const plate = createPart(createContour(outer), {
  id: "p",
  edgeRanges: [
    {
      name: "edge",
      start: { anchorId: outer.anchors[0]?.id ?? "", t: 0 },
      end: { anchorId: outer.anchors[1]?.id ?? "", t: 0 },
    },
  ],
});

/**
 * Pièce de test avec un volume donné.
 *
 * @param volume - Volume.
 * @returns La pièce.
 */
function withVolume(volume: PartVolume): IPart {
  return { ...plate, volume };
}

/**
 * Codes des problèmes d'une plaque de 6 mm traitée par un profil.
 *
 * @param profile - Profil.
 * @param faces - Faces touchées (les deux par défaut).
 * @returns Les codes.
 */
function profileCodes(profile: EdgeProfile, faces: EEdgeFace = EEdgeFace.BOTH): string[] {
  const treatment: IEdgeTreatment = { id: "t", faces, profile };
  return validatePartVolume(withVolume(createExtrusion(6, [treatment]))).map(({ code }) => code);
}

describe("validatePartVolume", () => {
  it("ne signale rien pour une pièce sans volume ou une plaque simple", () => {
    expect(validatePartVolume(plate)).toEqual([]);
    expect(validatePartVolume(withVolume(createExtrusion(6)))).toEqual([]);
  });

  it("signale une épaisseur nulle, un décalage infini et des traitements répétés", () => {
    const flat = { kind: EVolumeKind.EXTRUSION, edges: [] } as const;
    expect(validatePartVolume(withVolume({ ...flat, thickness: 0 }))).toEqual([
      expect.objectContaining({ code: "invalid-volume", severity: "error" }),
    ]);
    const round: IEdgeTreatment = {
      id: "r",
      faces: EEdgeFace.BOTH,
      profile: { kind: EEdgeProfileKind.ROUNDED, radius: 1 },
    };
    const issues = validatePartVolume(
      withVolume({ ...flat, thickness: 6, offset: Infinity, edges: [round, round, round] }),
    );
    expect(issues.map(({ message }) => message)).toEqual([
      "Le décalage doit être fini.",
      "Traitement de bord « r » répété.",
    ]);
  });

  it("signale une plage de bord absente de la pièce", () => {
    const treatment: IEdgeTreatment = {
      id: "t",
      edgeRanges: ["edge", "spine"],
      faces: EEdgeFace.TOP,
      profile: { kind: EEdgeProfileKind.BEVEL, width: 1, height: 1 },
    };
    expect(validatePartVolume(withVolume(createExtrusion(6, [treatment])))).toEqual([
      {
        code: "unknown-edge-range",
        severity: "error",
        message: "Traitement « t » : aucune plage de bord « spine » dans la pièce.",
      },
    ]);
  });

  it("contrôle la pente plate et son micro-biseau", () => {
    const flat = { kind: EEdgeProfileKind.FLAT, width: 20, edgeThickness: 0.3 } as const;
    expect(profileCodes(flat)).toEqual([]);
    expect(profileCodes({ ...flat, width: 0 })).toEqual(["invalid-volume"]);
    expect(profileCodes({ ...flat, edgeThickness: 6 })).toEqual(["invalid-volume"]);
    expect(profileCodes({ ...flat, edgeThickness: -1 })).toEqual(["invalid-volume"]);
    expect(profileCodes({ ...flat, edgeThickness: 0 })).toEqual(["profile-too-deep"]);
    expect(profileCodes({ ...flat, microBevel: { width: 0.5, angle: 0.4 } })).toEqual([]);
    expect(profileCodes({ ...flat, microBevel: { width: 30, angle: 0.4 } })).toEqual([
      "invalid-volume",
    ]);
    expect(profileCodes({ ...flat, microBevel: { width: 0, angle: 0.4 } })).toEqual([
      "invalid-volume",
    ]);
    expect(profileCodes({ ...flat, microBevel: { width: 0.5, angle: 0 } })).toEqual([
      "invalid-volume",
    ]);
    expect(profileCodes({ ...flat, microBevel: { width: 0.5, angle: 2 } })).toEqual([
      "invalid-volume",
    ]);
  });

  it("rapporte un profil trop profond en avertissement", () => {
    const [issue] = validatePartVolume(
      withVolume(
        createExtrusion(6, [
          { id: "g", faces: EEdgeFace.TOP, profile: { kind: EEdgeProfileKind.ROUNDED, radius: 6 } },
        ]),
      ),
    );
    expect(issue).toEqual({
      code: "profile-too-deep",
      severity: "warning",
      message:
        "Traitement « g » : le profil retire plus que l'épaisseur disponible, borné au maillage.",
    });
  });

  it("contrôle le chanfrein et l'arrondi selon les faces touchées", () => {
    expect(profileCodes({ kind: EEdgeProfileKind.BEVEL, width: 1, height: 2 })).toEqual([]);
    expect(profileCodes({ kind: EEdgeProfileKind.BEVEL, width: 1, height: 3 })).toEqual([
      "profile-too-deep",
    ]);
    expect(
      profileCodes({ kind: EEdgeProfileKind.BEVEL, width: 1, height: 3 }, EEdgeFace.BOTTOM),
    ).toEqual([]);
    expect(profileCodes({ kind: EEdgeProfileKind.BEVEL, width: 0, height: 1 })).toEqual([
      "invalid-volume",
    ]);
    expect(profileCodes({ kind: EEdgeProfileKind.BEVEL, width: 1, height: Number.NaN })).toEqual([
      "invalid-volume",
    ]);
    expect(profileCodes({ kind: EEdgeProfileKind.ROUNDED, radius: 2 })).toEqual([]);
    expect(profileCodes({ kind: EEdgeProfileKind.ROUNDED, radius: -1 })).toEqual([
      "invalid-volume",
    ]);
  });

  it("contrôle le rayon du creux et le bombé", () => {
    const concave = {
      kind: EEdgeProfileKind.CONCAVE,
      width: 20,
      edgeThickness: 0.4,
      radius: 100,
    } as const;
    expect(profileCodes(concave)).toEqual([]);
    expect(profileCodes({ ...concave, radius: 5 })).toEqual(["invalid-volume"]);
    expect(profileCodes({ ...concave, radius: Number.NaN })).toEqual(["invalid-volume"]);
    expect(profileCodes({ ...concave, width: -1, radius: 5 })).toEqual(["invalid-volume"]);
    expect(profileCodes({ ...concave, microBevel: { width: 40, angle: 0.3 } })).toEqual([
      "invalid-volume",
    ]);
    const convex = {
      kind: EEdgeProfileKind.CONVEX,
      width: 10,
      edgeThickness: 1,
      bulge: 0.5,
    } as const;
    expect(profileCodes(convex)).toEqual([]);
    expect(profileCodes({ ...convex, bulge: 1.5 })).toEqual(["invalid-volume"]);
    expect(profileCodes({ ...convex, bulge: -0.1 })).toEqual(["invalid-volume"]);
  });

  it("contrôle la courbe d'un profil personnalisé", () => {
    const curve = createPolylinePath([vec2(0, 1), vec2(0.4, 0.3), vec2(1, 0)], { closed: false });
    const custom = { kind: EEdgeProfileKind.CUSTOM, width: 8, depth: 1, curve } as const;
    expect(profileCodes(custom)).toEqual([]);
    expect(profileCodes({ ...custom, depth: 4 })).toEqual(["profile-too-deep"]);
    expect(profileCodes({ ...custom, width: 0 })).toEqual(["invalid-volume"]);
    const invalidCurves = [
      createPolylinePath([vec2(0, 1), vec2(0.4, 0.3), vec2(1, 0)]),
      createPolylinePath([vec2(0, 1)], { closed: false }),
      createPolylinePath([vec2(0, 1), vec2(0.6, 0.3), vec2(0.4, 0.2), vec2(1, 0)], {
        closed: false,
      }),
      createPolylinePath([vec2(0, 1), vec2(0.5, 1.5), vec2(1, 0)], { closed: false }),
      createPolylinePath([vec2(0, 1), vec2(0.5, -0.5), vec2(1, 0)], { closed: false }),
      createPolylinePath([vec2(0.1, 1), vec2(1, 0)], { closed: false }),
      createPolylinePath([vec2(0, 1), vec2(0.9, 0)], { closed: false }),
      createPolylinePath([vec2(0, 1), vec2(1, 0.2)], { closed: false }),
    ];
    for (const invalidCurve of invalidCurves) {
      expect(profileCodes({ ...custom, curve: invalidCurve })).toEqual(["invalid-volume"]);
    }
  });

  it("contrôle l'axe, les sections et le décalage d'un loft", () => {
    const section = (position: number) => ({
      position,
      path: createRectanglePath(vec2(-9, -10), 18, 20),
    });
    const axis = { from: vec2(0, 20), to: vec2(100, 20) };
    const loft = createLoft(axis, [section(0), section(1)]);
    expect(validatePartVolume(withVolume(loft))).toEqual([]);
    const messages = validatePartVolume(
      withVolume({
        ...loft,
        axis: { from: vec2(0, 0), to: vec2(0, 0) },
        sections: [
          section(0.5),
          { position: 0.2, path: createPolylinePath([vec2(0, 0), vec2(1, 1)], { closed: false }) },
        ],
        offset: Number.NaN,
      }),
    ).map(({ message }) => message);
    expect(messages).toEqual([
      "L'axe du loft doit avoir une longueur non nulle.",
      "Le loft demande au moins deux sections, de positions croissantes dans [0, 1].",
      "La section 2 doit être un tracé fermé d'au moins trois ancres.",
      "Le décalage doit être fini.",
    ]);
    expect(
      validatePartVolume(withVolume({ ...loft, sections: [section(-1), section(1)] })),
    ).toHaveLength(1);
  });
});
