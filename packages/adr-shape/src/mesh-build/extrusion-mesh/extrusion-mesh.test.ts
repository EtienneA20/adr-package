import { describe, expect, it } from "vitest";

import {
  createCirclePath,
  createContour,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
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

  it.each([
    ["pente plate", { kind: EEdgeProfileKind.FLAT, width: 7, edgeThickness: 1 }],
    ["arrondi", { kind: EEdgeProfileKind.ROUNDED, radius: 4 }],
  ] as const)("sépare nettement la face et le profil, sans dent (%s)", (_name, profile) => {
    // Un coin rentrant : la limite du profil y est un arc, pas seulement des droites.
    const outline = [
      [0, 0],
      [80, 0],
      [80, 20],
      [30, 20],
      [30, 70],
      [0, 70],
    ].map(([x = 0, y = 0]) => vec2(x, y));
    const part = createPart(createContour(createPolylinePath(outline)));
    const tolerance = 0.05;
    const mesh = extrusionMesh(
      part,
      createExtrusion(10, [{ id: "edge", faces: EEdgeFace.TOP, profile }]),
      resolveMeshOptions({ tolerance }, 106),
    );
    expect(analyzeMesh(mesh, 1e-6).watertight).toBe(true);
    // Altitude la plus basse de chaque triangle d'une zone : la face est plate, le profil descend.
    const lowest = (zone: ESurfaceZone): number[] =>
      mesh.groups
        .filter(({ kind }) => kind === zone)
        .flatMap(({ start, count }) =>
          Array.from({ length: count / 3 }, (_, triangle) =>
            Math.min(
              ...[0, 1, 2].map(
                (k) => mesh.positions[3 * (mesh.indices[start + 3 * triangle + k] ?? 0) + 2] ?? 0,
              ),
            ),
          ),
        );
    expect(Math.min(...lowest(ESurfaceZone.TOP))).toBeGreaterThan(5 - 0.06);
    expect(Math.max(...lowest(ESurfaceZone.PROFILE))).toBeLessThan(5);
  });
});
