import { describe, expect, it } from "vitest";

import { TriangleMesh } from "../../mesh-triangulate";
import { creaseSettler } from "./crease-settler";

/** Cercle de rayon 5 autour de l'origine. */
const CIRCLE = { field: (x: number, y: number) => Math.hypot(x, y), level: 5 };

/**
 * Losange dont la diagonale 0 – 1 est une corde du cercle, coupée en son milieu (sommet 4).
 *
 * @param apex - Distance du sommet 2, au-delà du cercle, à l'origine.
 * @param constrained - La corde est une arête contrainte.
 * @returns La triangulation.
 */
function chord(apex = 8, constrained = true): TriangleMesh {
  const mesh = new TriangleMesh();
  for (const [x, y] of [
    [4, -3],
    [4, 3],
    [apex, 0],
    [0, 0],
  ] as const) {
    mesh.addVertex(x, y);
  }
  mesh.addTriangle(0, 2, 1);
  mesh.addTriangle(0, 1, 3);
  mesh.markBoundary();
  if (constrained) mesh.constrain(0, 1);
  mesh.split(0, 1, mesh.addVertex(4, 0));
  return mesh;
}

describe("creaseSettler", () => {
  it("ramène le milieu d'une corde sur sa courbe, quel que soit le sens de l'arête", () => {
    for (const [a, b] of [
      [0, 1],
      [1, 0],
    ] as const) {
      const mesh = chord();
      creaseSettler(mesh, [CIRCLE])(4, a, b);
      expect([mesh.xs[4], mesh.ys[4]]).toEqual([5, 0]);
    }
  });

  it("laisse en place un sommet hors des lignes, déjà sur la sienne ou hors de portée", () => {
    const still = (mesh: TriangleMesh, line: typeof CIRCLE): void => {
      creaseSettler(mesh, [line])(4, 0, 1);
      expect([mesh.xs[4], mesh.ys[4]]).toEqual([4, 0]);
    };
    still(chord(8, false), CIRCLE);
    still(chord(), { ...CIRCLE, level: 6 });
    still(chord(), { field: (x) => x, level: 4 });
    still(chord(), { field: (x, y) => (y === 0 ? Infinity : Math.hypot(x, y)), level: 5 });
  });

  it("renonce si le déplacement retourne un triangle", () => {
    const mesh = chord(4.5);
    creaseSettler(mesh, [CIRCLE])(4, 0, 1);
    expect([mesh.xs[4], mesh.ys[4]]).toEqual([4, 0]);
  });

  it("ignore une coupe du pourtour", () => {
    const mesh = chord();
    const middle = mesh.addVertex(2, -1.5);
    mesh.split(3, 0, middle);
    creaseSettler(mesh, [{ field: () => 5, level: 5 }])(middle, 3, 0);
    expect([mesh.xs[middle], mesh.ys[middle]]).toEqual([2, -1.5]);
  });
});
