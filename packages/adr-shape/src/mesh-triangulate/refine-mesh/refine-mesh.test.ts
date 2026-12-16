import { describe, expect, it } from "vitest";

import { triangulateLoops } from "../triangulate-loops";
import { edgeLength, refineMesh } from "./refine-mesh";

const square = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
];

describe("refineMesh", () => {
  it("coupe les arêtes jusqu'à la longueur demandée", () => {
    const { mesh } = triangulateLoops([square]);
    refineMesh(mesh, (a, b) => edgeLength(mesh, a, b) > 2);
    const lengths = mesh.edges().map(([a, b]) => edgeLength(mesh, a, b));
    expect(Math.max(...lengths)).toBeLessThanOrEqual(2);
    const area = Array.from({ length: mesh.triangleCount }, (_, triangle) => {
      const [a, b, c] = mesh.vertices(triangle);
      const [ax, ay, bx, by, cx, cy] = [a, b, c].flatMap((vertex) => [
        mesh.xs[vertex] ?? 0,
        mesh.ys[vertex] ?? 0,
      ]) as [number, number, number, number, number, number];
      return ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) / 2;
    });
    expect(area.every((value) => value > 0)).toBe(true);
    expect(area.reduce((sum, value) => sum + value, 0)).toBeCloseTo(100, 9);
  });

  it("passe les arêtes basculées entre-temps", () => {
    const polygon = Array.from({ length: 40 }, (_, index) => ({
      x: 10 * Math.cos((index / 40) * 2 * Math.PI),
      y: 10 * Math.sin((index / 40) * 2 * Math.PI),
    }));
    const { mesh } = triangulateLoops([polygon]);
    refineMesh(mesh, (a, b) => edgeLength(mesh, a, b) > 1.5);
    expect(Math.max(...mesh.edges().map(([a, b]) => edgeLength(mesh, a, b)))).toBeLessThanOrEqual(
      1.5,
    );
  });

  it("lève INVALID_ARGUMENT au-delà du nombre maximal de sommets", () => {
    const { mesh } = triangulateLoops([square], 20);
    expect(() => {
      refineMesh(mesh, (a, b) => edgeLength(mesh, a, b) > 0.5);
    }).toThrow(expect.objectContaining({ code: "invalid-argument" }));
  });
});
