import { describe, expect, it } from "vitest";

import { ESurfaceZone } from "../../material";
import { analyzeMesh } from "../../mesh-data";
import { SurfaceBuilder } from "./surface-builder";

/** Faces d'un cube unité, deux triangles chacune, orientées vers l'extérieur. */
const CUBE_FACES: readonly (readonly [number, number, number])[] = [
  [0, 2, 3],
  [0, 3, 1],
  [4, 5, 7],
  [4, 7, 6],
  [0, 1, 5],
  [0, 5, 4],
  [2, 6, 7],
  [2, 7, 3],
  [0, 4, 6],
  [0, 6, 2],
  [1, 3, 7],
  [1, 7, 5],
];

const GROUPS = [{ kind: ESurfaceZone.SIDE }, { kind: ESurfaceZone.TOP }];

/**
 * Cube unité dans un assembleur, sommet `x + 2y + 4z`.
 *
 * @param group - Zone de chaque triangle.
 * @returns L'assembleur.
 */
function cube(group: (triangle: number) => number = () => 0): SurfaceBuilder {
  const builder = new SurfaceBuilder();
  for (let vertex = 0; vertex < 8; vertex++) {
    builder.addVertex(vertex & 1, (vertex >> 1) & 1, (vertex >> 2) & 1);
  }
  CUBE_FACES.forEach((corners, triangle) => {
    builder.addTriangle(group(triangle), corners, [0, 0, 0, 0, 0, 0]);
  });
  return builder;
}

describe("SurfaceBuilder", () => {
  it("garde les arêtes vives au-delà de l'angle limite", () => {
    const mesh = cube().build({ groups: GROUPS, creaseAngle: Math.PI / 6 });
    expect(mesh.positions).toHaveLength(24 * 3);
    expect(mesh.indices).toHaveLength(36);
    expect(Array.from(mesh.normals.slice(0, 3))).toEqual([0, 0, -1]);
    const report = analyzeMesh(mesh, 1e-9);
    expect(report.watertight).toBe(true);
    expect(report.volume).toBeCloseTo(1, 12);
  });

  it("lisse les normales en deçà de l'angle limite, sauf sur une arête vive", () => {
    const smooth = cube().build({ groups: GROUPS, creaseAngle: Math.PI });
    expect(smooth.positions).toHaveLength(8 * 3);
    const [x, y, z] = Array.from(smooth.normals.slice(0, 3));
    expect(Math.hypot(x ?? 0, y ?? 0, z ?? 0)).toBeCloseTo(1, 6);
    const hard = cube().build({
      groups: GROUPS,
      creaseAngle: Math.PI,
      // Deux arêtes vives au sommet 0 coupent en deux l'anneau de ses triangles.
      hard: (a, b) => Math.min(a, b) === 0 && [1, 2].includes(Math.max(a, b)),
    });
    expect(hard.positions).toHaveLength(9 * 3);
  });

  it("range les triangles par zone et sépare les zones", () => {
    const mesh = cube((triangle) => (triangle < 2 ? 1 : 0)).build({
      groups: GROUPS,
      creaseAngle: Math.PI,
    });
    expect(mesh.groups).toEqual([
      { kind: ESurfaceZone.SIDE, start: 0, count: 30 },
      { kind: ESurfaceZone.TOP, start: 30, count: 6 },
    ]);
  });

  it("duplique un sommet dont les coordonnées de texture changent", () => {
    const builder = new SurfaceBuilder();
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ] as const) {
      builder.addVertex(x, y, 0);
    }
    builder.addTriangle(0, [0, 1, 2], [0, 0, 1, 0, 1, 1]);
    builder.addTriangle(0, [0, 2, 3], [5, 5, 1, 1, 0, 1]);
    const mesh = builder.build({ groups: GROUPS, creaseAngle: Math.PI / 6 });
    expect(mesh.positions).toHaveLength(5 * 3);
  });

  it("laisse nulle la normale d'un triangle dégénéré isolé", () => {
    const builder = new SurfaceBuilder();
    builder.addVertex(0, 0, 0);
    builder.addVertex(1, 0, 0);
    builder.addVertex(2, 0, 0);
    builder.addTriangle(0, [0, 1, 2], [0, 0, 0, 0, 0, 0]);
    expect(Array.from(builder.build({ groups: GROUPS, creaseAngle: 0 }).normals)).toEqual(
      Array.from({ length: 9 }, () => 0),
    );
  });
});
