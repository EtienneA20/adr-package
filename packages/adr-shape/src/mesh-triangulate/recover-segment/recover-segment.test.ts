import { describe, expect, it } from "vitest";

import { insertPoint } from "../insert-point";
import { edgeLength } from "../refine-mesh";
import type { TriangleMesh } from "../triangle-mesh";
import { triangulateLoops } from "../triangulate-loops";
import { recoverSegment } from "./recover-segment";

const SQUARE = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
];

/**
 * Sommet le plus proche d'un point.
 *
 * @param mesh - Triangulation.
 * @param x - Abscisse.
 * @param y - Ordonnée.
 * @returns Le sommet.
 */
function vertexAt(mesh: TriangleMesh, x: number, y: number): number {
  const vertex = mesh.xs.findIndex(
    (vx, index) => Math.hypot(vx - x, (mesh.ys[index] ?? 0) - y) < 1e-9,
  );
  if (vertex < 0) throw new Error(`sommet attendu en (${String(x)}, ${String(y)})`);
  return vertex;
}

describe("recoverSegment", () => {
  it("contraint une arête déjà présente", () => {
    const { mesh } = triangulateLoops([SQUARE]);
    const [a, b] = mesh.edges().find(([p, q]) => !mesh.isConstrained(p, q)) ?? [0, 0];
    recoverSegment(mesh, a, b, 1e-3);
    expect(mesh.isConstrained(a, b)).toBe(true);
  });

  it("fait du segment une chaîne d'arêtes contraintes, par milieux insérés", () => {
    const strip = [
      { x: 0, y: 0 },
      { x: 12, y: 0 },
      { x: 12, y: 3 },
      { x: 0, y: 3 },
    ];
    const { mesh } = triangulateLoops([strip]);
    const [a, b] = mesh.hasEdge(vertexAt(mesh, 0, 0), vertexAt(mesh, 12, 3))
      ? [vertexAt(mesh, 12, 0), vertexAt(mesh, 0, 3)]
      : [vertexAt(mesh, 0, 0), vertexAt(mesh, 12, 3)];
    const before = mesh.xs.length;
    recoverSegment(mesh, a, b, 1e-3);
    expect(mesh.xs.length).toBeGreaterThan(before);
    const onDiagonal = mesh.xs.flatMap((x, vertex) =>
      Math.abs(
        (x - (mesh.xs[a] ?? 0)) * ((mesh.ys[b] ?? 0) - (mesh.ys[a] ?? 0)) -
          ((mesh.ys[vertex] ?? 0) - (mesh.ys[a] ?? 0)) * ((mesh.xs[b] ?? 0) - (mesh.xs[a] ?? 0)),
      ) < 1e-9
        ? [vertex]
        : [],
    );
    const chain = mesh.edges().filter(([p, q]) => onDiagonal.includes(p) && onDiagonal.includes(q));
    expect(chain.every(([p, q]) => mesh.isConstrained(p, q))).toBe(true);
    const length = chain.reduce((sum, [p, q]) => sum + edgeLength(mesh, p, q), 0);
    expect(length).toBeCloseTo(Math.hypot(12, 3), 9);
  });

  it("abandonne un segment trop court ou dont le milieu tombe sur un sommet", () => {
    const { mesh } = triangulateLoops([SQUARE]);
    const missing = mesh.hasEdge(0, 2) ? ([1, 3] as const) : ([0, 2] as const);
    insertPoint(mesh, { x: 5, y: 5 }, 0, 1e-3);
    const before = mesh.xs.length;
    recoverSegment(mesh, missing[0], missing[1], 1e-3);
    expect(mesh.xs.length).toBe(before);
    expect(mesh.hasEdge(missing[0], missing[1])).toBe(false);
    const { mesh: other } = triangulateLoops([SQUARE]);
    const pair = other.hasEdge(0, 2) ? ([1, 3] as const) : ([0, 2] as const);
    recoverSegment(other, pair[0], pair[1], 10);
    expect(other.xs.length).toBe(4);
  });
});
