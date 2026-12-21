import { describe, expect, it } from "vitest";

import { edgeLength, refineMesh } from "../refine-mesh";
import { TriangleMesh } from "../triangle-mesh";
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

  it("amène sur la ligne un sommet trop proche, sans laisser de triangle à cheval", () => {
    const { mesh } = triangulateLoops([square]);
    refineMesh(mesh, (a, b) => edgeLength(mesh, a, b) > 3);
    const inside = mesh.xs.findIndex((x, vertex) => x > 1 && x < 9 && !mesh.isOnBoundary(vertex));
    const level = (mesh.xs[inside] ?? 0) + 5e-4;
    insertIsoline(mesh, (x) => x, level, 1e-3);
    expect(mesh.xs[inside]).toBeCloseTo(level, 12);
    expect(mesh.isFanValid(inside)).toBe(true);
  });

  it("ne déplace pas un sommet d'une ligne déjà posée", () => {
    const { mesh } = triangulateLoops([square]);
    refineMesh(mesh, (a, b) => edgeLength(mesh, a, b) > 3);
    insertIsoline(mesh, (x) => x, 3.3, 1e-3);
    const before = mesh.xs.map((x, vertex) => ({ vertex, x })).filter(({ x }) => x === 3.3);
    expect(before.length).toBeGreaterThan(2);
    insertIsoline(mesh, (x) => x, 3.3005, 1e-3);
    for (const { vertex, x } of before) expect(mesh.xs[vertex]).toBe(x);
  });

  it("ne déplace pas de sommet là où le champ saute", () => {
    const { mesh } = triangulateLoops([square]);
    refineMesh(mesh, (a, b) => edgeLength(mesh, a, b) > 3);
    const inside = mesh.xs.findIndex((x, vertex) => x > 1 && x < 9 && !mesh.isOnBoundary(vertex));
    const x0 = mesh.xs[inside] ?? 0;
    insertIsoline(mesh, (x) => (x > x0 + 5e-4 ? Infinity : 0), 1, 1e-3);
    expect(mesh.xs[inside]).toBe(x0);
  });

  it("fait passer la ligne par un sommet qu'elle ne peut pas déplacer", () => {
    // Le sommet 4, à 0,01 au-dessus de la ligne y = 5, s'aplatirait entre ses voisins 5 et 6.
    const mesh = new TriangleMesh();
    for (const [x, y] of [
      [0, 0],
      [10, 0],
      [10, 5],
      [0, 5],
      [5, 5.01],
      [5, 10],
    ] as const) {
      mesh.addVertex(x, y);
    }
    mesh.addTriangle(0, 1, 4);
    mesh.addTriangle(1, 2, 4);
    mesh.addTriangle(0, 4, 3);
    mesh.addTriangle(3, 4, 5);
    mesh.addTriangle(4, 2, 5);
    mesh.markBoundary();
    mesh.constrain(4, 5);
    insertIsoline(mesh, (_x, y) => y, 5, 0.05);
    expect(mesh.ys[4]).toBe(5.01);
    expect(mesh.isConstrained(3, 4)).toBe(true);
    expect(mesh.isConstrained(4, 2)).toBe(true);
  });

  it("remet en place un sommet dont le déplacement retournerait un triangle", () => {
    // Le triangle 0, 1, 2 est plus fin que le déplacement : il se retournerait.
    const mesh = new TriangleMesh();
    for (const [x, y] of [
      [0, 5.004],
      [10, 5.004],
      [5, 5.01],
      [5, 10],
      [5, 0],
    ] as const) {
      mesh.addVertex(x, y);
    }
    mesh.addTriangle(0, 1, 2);
    mesh.addTriangle(2, 1, 3);
    mesh.addTriangle(0, 2, 3);
    mesh.addTriangle(4, 1, 0);
    mesh.markBoundary();
    const tilted = (x: number, y: number): number => y + (x === 5 ? 0 : 0.002);
    insertIsoline(mesh, (x, y) => tilted(x, y), 5.005, 0.05);
    expect(mesh.ys[2]).toBe(5.01);
    expect(mesh.isFanValid(2)).toBe(true);
  });
});
