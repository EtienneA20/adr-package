import { describe, expect, it } from "vitest";

import { edgeLength, refineMesh } from "../refine-mesh";
import { triangulateLoops } from "../triangulate-loops";
import { insertIsoline } from "./insert-isoline";

const square = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
];

describe("insertIsoline", () => {
  it("fait passer une chaîne d'arêtes contraintes par la ligne de niveau", () => {
    const { mesh } = triangulateLoops([square]);
    refineMesh(mesh, (a, b) => edgeLength(mesh, a, b) > 3);
    insertIsoline(mesh, (x) => x, 3.3, 1e-3);
    const onLine = mesh.xs.flatMap((x, vertex) => (Math.abs(x - 3.3) < 1e-9 ? [vertex] : []));
    expect(onLine.length).toBeGreaterThanOrEqual(2);
    const ys = onLine.map((vertex) => mesh.ys[vertex] ?? 0);
    expect(Math.min(...ys)).toBeCloseTo(0, 9);
    expect(Math.max(...ys)).toBeCloseTo(10, 9);
    const crossing = mesh
      .edges()
      .filter(([a, b]) => ((mesh.xs[a] ?? 0) - 3.3) * ((mesh.xs[b] ?? 0) - 3.3) < -1e-12);
    expect(crossing).toEqual([]);
    const constrained = mesh
      .edges()
      .filter(([a, b]) => onLine.includes(a) && onLine.includes(b) && mesh.isConstrained(a, b));
    expect(constrained.length).toBe(onLine.length - 1);
  });

  it("n'ajoute pas de sommet trop près d'un sommet existant", () => {
    const { mesh } = triangulateLoops([square]);
    const before = mesh.xs.length;
    insertIsoline(mesh, (x) => x, 1e-4, 1e-3);
    expect(mesh.xs.length).toBe(before);
  });

  it("contraint les arêtes déjà sur la ligne", () => {
    const { mesh } = triangulateLoops([square]);
    insertIsoline(mesh, (x) => x, 0, 1e-3);
    expect(mesh.isConstrained(0, 3) || mesh.isConstrained(3, 0)).toBe(true);
  });
});
