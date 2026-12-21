import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { ESurfaceZone } from "../../material";
import { analyzeMesh, type IMeshData } from "../../mesh-data";
import { starPathArbitrary } from "../../test-utils";
import { vec2 } from "../../vector";
import {
  EEdgeFace,
  EEdgeProfileKind,
  ESectionInterpolation,
  createExtrusion,
  createLoft,
  type IEdgeTreatment,
} from "../../volume";
import { meshPart } from "./mesh-part";

const CONTOUR = createContour(createRectanglePath(vec2(0, -10), 100, 20));

/** Traitements de bord tirés au hasard : aucun, un arrondi des deux faces ou un chanfrein. */
const TREATMENTS: fc.Arbitrary<readonly IEdgeTreatment[]> = fc.oneof(
  fc.constant<readonly IEdgeTreatment[]>([]),
  fc
    .double({ min: 0.2, max: 2, noNaN: true })
    .map((radius): IEdgeTreatment[] => [
      { id: "r", faces: EEdgeFace.BOTH, profile: { kind: EEdgeProfileKind.ROUNDED, radius } },
    ]),
  fc.double({ min: 1, max: 6, noNaN: true }).map((width): IEdgeTreatment[] => [
    {
      id: "f",
      faces: EEdgeFace.TOP,
      profile: { kind: EEdgeProfileKind.FLAT, width, edgeThickness: 0.5 },
    },
  ]),
);

/**
 * Vrai si chaque normale est unitaire et du côté de la face de chacun de ses triangles.
 *
 * @param mesh - Maillage.
 * @returns Le résultat.
 */
function outwardUnitNormals(mesh: IMeshData): boolean {
  const { positions: p, normals: n, indices } = mesh;
  const at = (array: Float32Array, index: number): number => array[index] ?? Number.NaN;
  for (let corner = 0; corner < indices.length; corner += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => 3 * (indices[corner + k] ?? 0)) as [
      number,
      number,
      number,
    ];
    const [ux, uy, uz] = [0, 1, 2].map((k) => at(p, b + k) - at(p, a + k)) as [
      number,
      number,
      number,
    ];
    const [vx, vy, vz] = [0, 1, 2].map((k) => at(p, c + k) - at(p, a + k)) as [
      number,
      number,
      number,
    ];
    const face = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const vertex of [a, b, c]) {
      const normal = [at(n, vertex), at(n, vertex + 1), at(n, vertex + 2)];
      if (Math.abs(Math.hypot(...normal) - 1) > 1e-5) return false;
      if (normal.reduce((sum, value, k) => sum + value * (face[k] ?? 0), 0) < 0) return false;
    }
  }
  return true;
}

describe("meshPart", () => {
  it("maille une plaque, avec le volume par défaut si la pièce n'en a pas", () => {
    const report = analyzeMesh(meshPart(createPart(CONTOUR)), 1e-6);
    expect(report.watertight).toBe(true);
    expect(report.volume).toBeCloseTo(100 * 20 * 3, 3);
    const thick = analyzeMesh(meshPart(createPart(CONTOUR, { volume: createExtrusion(5) })), 1e-6);
    expect(thick.volume).toBeCloseTo(100 * 20 * 5, 3);
  });

  it("maille un loft", () => {
    const section = createRectanglePath(vec2(-5, 0), 10, 8);
    const volume = createLoft(
      { from: vec2(5, 0), to: vec2(95, 0) },
      [
        { position: 0, path: section },
        { position: 1, path: section },
      ],
      ESectionInterpolation.LINEAR,
    );
    const mesh = meshPart(createPart(CONTOUR, { volume }), { sectionSamples: 36 });
    expect(mesh.groups.map(({ kind }) => kind)).toEqual([ESurfaceZone.SIDE, ESurfaceZone.CAP]);
    expect(analyzeMesh(mesh, 1e-6).volume).toBeCloseTo(20 * 8 * 90, 3);
  });

  it("donne un maillage étanche, orienté vers l'extérieur, dans l'épaisseur demandée", async () => {
    await fc.assert(
      fc.property(
        starPathArbitrary({ curved: true }),
        fc.double({ min: 1, max: 10, noNaN: true }),
        TREATMENTS,
        (path, thickness, edges) => {
          const mesh = meshPart(
            createPart(createContour(path), {
              volume: createExtrusion(thickness, edges),
            }),
          );
          const report = analyzeMesh(mesh, 1e-6);
          expect(report.watertight).toBe(true);
          expect(report.volume).toBeGreaterThan(0);
          expect(outwardUnitNormals(mesh)).toBe(true);
          expect(report.bounds.max.z).toBeLessThanOrEqual(thickness / 2 + 1e-5);
          expect(report.bounds.min.z).toBeGreaterThanOrEqual(-thickness / 2 - 1e-5);
          expect(report.bounds.max.z - report.bounds.min.z).toBeCloseTo(thickness, 4);
        },
      ),
      { numRuns: 15 },
    );
  });
});
