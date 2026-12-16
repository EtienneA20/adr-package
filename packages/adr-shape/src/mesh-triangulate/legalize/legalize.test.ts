import { describe, expect, it } from "vitest";

import { TriangleMesh } from "../triangle-mesh";
import { legalize } from "./legalize";

/**
 * Losange aplati coupé par sa longue diagonale (non Delaunay).
 *
 * @param height - Demi-hauteur du losange.
 * @returns La triangulation.
 */
function rhombus(height: number): TriangleMesh {
  const mesh = new TriangleMesh();
  for (const [x, y] of [
    [-2, 0],
    [0, -height],
    [2, 0],
    [0, height],
  ] as const) {
    mesh.addVertex(x, y);
  }
  mesh.addTriangle(0, 1, 2);
  mesh.addTriangle(0, 2, 3);
  mesh.markBoundary();
  return mesh;
}

describe("legalize", () => {
  it("bascule la diagonale qui viole le critère du cercle", () => {
    const mesh = rhombus(1);
    legalize(mesh, mesh.edges());
    expect(mesh.hasEdge(1, 3)).toBe(true);
    expect(mesh.hasEdge(0, 2)).toBe(false);
  });

  it("garde une diagonale déjà de Delaunay, contrainte ou cocirculaire", () => {
    const tall = rhombus(3);
    legalize(tall, tall.edges());
    expect(tall.hasEdge(0, 2)).toBe(true);
    const constrained = rhombus(1);
    constrained.constrain(0, 2);
    legalize(constrained, constrained.edges());
    expect(constrained.hasEdge(0, 2)).toBe(true);
    const square = rhombus(2);
    legalize(square, square.edges());
    expect(square.hasEdge(0, 2)).toBe(true);
  });

  it("ne bascule pas un quadrilatère concave", () => {
    const mesh = new TriangleMesh();
    for (const [x, y] of [
      [0, 0],
      [4, 0],
      [1, 1],
      [0, 4],
    ] as const) {
      mesh.addVertex(x, y);
    }
    mesh.addTriangle(0, 1, 2);
    mesh.addTriangle(0, 2, 3);
    mesh.markBoundary();
    legalize(mesh, [[0, 2]]);
    expect(mesh.hasEdge(0, 2)).toBe(true);
  });

  it("ignore une arête qui n'existe plus", () => {
    const mesh = rhombus(1);
    expect(() => {
      legalize(mesh, [[1, 3]]);
    }).not.toThrow();
  });
});
