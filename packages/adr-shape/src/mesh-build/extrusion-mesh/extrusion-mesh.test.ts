import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { ESurfaceZone } from "../../material";
import { analyzeMesh, type IMeshData } from "../../mesh-data";
import { vec2 } from "../../vector";
import { EEdgeFace, EEdgeProfileKind, createExtrusion, type IEdgeTreatment } from "../../volume";
import { resolveMeshOptions } from "../resolved-options";
import { extrusionMesh } from "./extrusion-mesh";

const OUTER = createRectanglePath(vec2(0, 0), 60, 40);
const PLATE = createPart(createContour(OUTER, [createCirclePath(vec2(20, 20), 6)]));
const OPTIONS = resolveMeshOptions({}, Math.hypot(60, 40));

/**
 * Maille la plaque percée de 4 mm.
 *
 * @param edges - Traitements.
 * @param offset - Décalage.
 * @returns Le maillage.
 */
function plate(edges: readonly IEdgeTreatment[] = [], offset = 0): IMeshData {
  return extrusionMesh(PLATE, createExtrusion(4, edges, offset), OPTIONS);
}

/**
 * Normales unitaires d'un maillage.
 *
 * @param mesh - Maillage.
 * @returns Vrai si toutes sont unitaires.
 */
function unitNormals(mesh: IMeshData): boolean {
  for (let vertex = 0; vertex < mesh.normals.length; vertex += 3) {
    const length = Math.hypot(
      mesh.normals[vertex] ?? 0,
      mesh.normals[vertex + 1] ?? 0,
      mesh.normals[vertex + 2] ?? 0,
    );
    if (Math.abs(length - 1) > 1e-5) return false;
  }
  return true;
}

describe("extrusionMesh", () => {
  it("maille une plaque percée étanche, de volume aire × épaisseur", () => {
    const mesh = plate([], 1);
    const report = analyzeMesh(mesh, 1e-6);
    expect(report.watertight).toBe(true);
    const area = 60 * 40 - Math.PI * 36;
    expect(report.volume).toBeGreaterThan(area * 4 * 0.999);
    expect(report.volume).toBeLessThan(area * 4 * 1.001);
    expect(report.bounds.min.z).toBeCloseTo(-1, 5);
    expect(report.bounds.max.z).toBeCloseTo(3, 5);
    expect(mesh.groups.map(({ kind }) => kind)).toEqual([
      ESurfaceZone.TOP,
      ESurfaceZone.BOTTOM,
      ESurfaceZone.SIDE,
    ]);
    expect(unitNormals(mesh)).toBe(true);
  });

  it("creuse les profils des deux faces en zones distinctes", () => {
    const mesh = plate([
      {
        id: "grind",
        faces: EEdgeFace.TOP,
        profile: {
          kind: EEdgeProfileKind.FLAT,
          width: 6,
          edgeThickness: 1,
          microBevel: { width: 0.5, angle: 0.8 },
        },
      },
      {
        id: "round",
        faces: EEdgeFace.BOTTOM,
        profile: { kind: EEdgeProfileKind.ROUNDED, radius: 1 },
      },
    ]);
    const report = analyzeMesh(mesh, 1e-6);
    expect(report.watertight).toBe(true);
    expect(unitNormals(mesh)).toBe(true);
    expect(mesh.groups.map(({ kind, treatmentId }) => treatmentId ?? kind)).toEqual([
      ESurfaceZone.TOP,
      ESurfaceZone.BOTTOM,
      ESurfaceZone.SIDE,
      "grind",
      "round",
    ]);
    expect(report.volume).toBeLessThan((60 * 40 - Math.PI * 36) * 4);
  });

  it("borne l'épaisseur au bord au plancher et reste étanche", () => {
    const mesh = plate([
      { id: "edge", faces: EEdgeFace.BOTH, profile: { kind: EEdgeProfileKind.ROUNDED, radius: 2 } },
    ]);
    expect(analyzeMesh(mesh, 1e-6).watertight).toBe(true);
    let thinnest = Infinity;
    for (let index = 0; index < mesh.positions.length; index += 3) {
      if (Math.abs(mesh.positions[index] ?? 0) < 1e-9)
        thinnest = Math.min(thinnest, Math.abs(mesh.positions[index + 2] ?? 0));
    }
    expect(thinnest).toBeCloseTo(OPTIONS.minThickness / 2, 5);
  });
});
