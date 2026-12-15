import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath } from "../../create";
import { createPart } from "../../document";
import { contourLoops } from "../../mesh-field";
import { triangulateLoops } from "../../mesh-triangulate";
import { vec2, type IVec2 } from "../../vector";
import { EEdgeFace, EEdgeProfileKind, createExtrusion, type EdgeProfile } from "../../volume";
import { createHeightField } from "../height-field";
import { profileShape } from "../profile-shape";
import { resolveMeshOptions } from "../resolved-options";
import { insertProfileRows, rowDistances } from "./profile-rows";

const TOLERANCE = 0.05;
const BEVEL: EdgeProfile = { kind: EEdgeProfileKind.BEVEL, width: 2, height: 1 };

/**
 * Pose les rangées d'un profil sur tout le pourtour d'un contour, ou sur une plage.
 *
 * @param outer - Points du contour.
 * @param profile - Profil.
 * @param edgeRanges - Plages traitées (toutes si absent).
 * @returns Les sommets ajoutés.
 */
function rows(
  outer: readonly IVec2[],
  profile: EdgeProfile,
  edgeRanges?: readonly string[],
): IVec2[] {
  const path = createPolylinePath(outer);
  const ranges =
    edgeRanges === undefined
      ? []
      : [
          {
            name: "bord",
            start: { anchorId: path.anchors[0]?.id ?? "", t: 0 },
            end: { anchorId: path.anchors[1]?.id ?? "", t: 0 },
          },
        ];
  const part = createPart(createContour(path), { edgeRanges: ranges });
  const treatment = {
    id: "t",
    faces: EEdgeFace.TOP,
    profile,
    ...(edgeRanges ? { edgeRanges } : {}),
  };
  const options = resolveMeshOptions({ tolerance: TOLERANCE }, 100);
  const field = createHeightField(part, createExtrusion(4, [treatment]), options);
  const { mesh, loopStarts } = triangulateLoops(contourLoops(part.contour, TOLERANCE));
  const before = mesh.xs.length;
  insertProfileRows(mesh, loopStarts, field.treatments, TOLERANCE);
  return mesh.xs.slice(before).map((x, index) => vec2(x, mesh.ys[before + index] ?? Number.NaN));
}

describe("rowDistances", () => {
  it("pose une rangée à chaque rupture de pente d'un profil linéaire", () => {
    expect(rowDistances(profileShape(BEVEL, 4, EEdgeFace.TOP), TOLERANCE)).toEqual([2]);
    const grind = {
      kind: EEdgeProfileKind.FLAT,
      width: 10,
      edgeThickness: 0.4,
      microBevel: { width: 1, angle: 0.6 },
    } as const;
    expect(rowDistances(profileShape(grind, 4, EEdgeFace.BOTH), TOLERANCE)).toEqual([1, 10]);
  });

  it("subdivise un profil courbe jusqu'à la tolérance", () => {
    const distances = rowDistances(
      profileShape({ kind: EEdgeProfileKind.ROUNDED, radius: 2 }, 4, EEdgeFace.TOP),
      TOLERANCE,
    );
    expect(distances.length).toBeGreaterThan(3);
    expect(distances.at(-1)).toBe(2);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(Math.min(...distances)).toBeGreaterThan(TOLERANCE);
  });
});

describe("insertProfileRows", () => {
  it("pose une rangée à distance du bord, coins saillants compris", () => {
    const added = rows([vec2(0, 0), vec2(20, 0), vec2(20, 20), vec2(0, 20)], BEVEL);
    expect(added.some(({ x, y }) => Math.hypot(x - 2, y - 2) < 1e-9)).toBe(true);
    expect(added).toHaveLength(4);
  });

  it("contourne un coin rentrant par un arc", () => {
    const corner = vec2(10, 10);
    const added = rows(
      [vec2(0, 0), vec2(20, 0), vec2(20, 10), corner, vec2(10, 20), vec2(0, 20)],
      BEVEL,
    );
    const around = added.filter(
      (point) => Math.hypot(point.x - corner.x, point.y - corner.y) < 2.5,
    );
    expect(around.length).toBeGreaterThan(2);
    for (const point of around) {
      expect(Math.hypot(point.x - corner.x, point.y - corner.y)).toBeCloseTo(2, 9);
    }
  });

  it("écarte les points d'une partie trop étroite et les bords non traités", () => {
    expect(rows([vec2(0, 0), vec2(40, 0), vec2(40, 3), vec2(0, 3)], BEVEL)).toEqual([]);
    const ranged = rows([vec2(0, 0), vec2(20, 0), vec2(20, 20), vec2(0, 20)], BEVEL, ["bord"]);
    expect(ranged.every((point) => point.y < 3)).toBe(true);
    expect(ranged.length).toBeGreaterThan(0);
  });
});
