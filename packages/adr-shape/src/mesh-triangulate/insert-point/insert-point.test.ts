import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { triangulateLoops } from "../triangulate-loops";
import { insertPoint, locatePoint } from "./insert-point";

/**
 * Carré de 10 mm triangulé.
 *
 * @returns La triangulation et ses boucles.
 */
function square() {
  return triangulateLoops([[vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)]]).mesh;
}

describe("locatePoint", () => {
  it("trouve le triangle qui contient un point en marchant", () => {
    const mesh = square();
    const triangle = locatePoint(mesh, vec2(9, 1), 0);
    expect(triangle).toBeDefined();
    const corners = mesh
      .vertices(triangle ?? -1)
      .map((vertex) => [mesh.xs[vertex], mesh.ys[vertex]]);
    expect(corners).toContainEqual([10, 0]);
  });

  it("échoue hors du contour ou au-delà du nombre de pas", () => {
    const mesh = square();
    expect(locatePoint(mesh, vec2(20, 5), 0)).toBeUndefined();
    const far = [0, 1].find((start) => locatePoint(mesh, vec2(9, 1), start, 1) === undefined);
    expect(far).toBeDefined();
  });
});

describe("insertPoint", () => {
  it("découpe le triangle qui contient le point en trois", () => {
    const mesh = square();
    const vertex = insertPoint(mesh, vec2(7, 2), 0, 0.1);
    expect(vertex).toBe(4);
    expect(mesh.triangleCount).toBe(4);
  });

  it("découpe l'arête qui porte le point", () => {
    const mesh = square();
    const vertex = insertPoint(mesh, vec2(5, 0), 0, 0.1);
    expect(vertex).toBe(4);
    expect(mesh.triangleCount).toBe(3);
    expect(mesh.nextOnBoundary(0)).toBe(4);
  });

  it("n'insère pas un point trop proche d'un sommet ou hors d'atteinte", () => {
    const mesh = square();
    expect(insertPoint(mesh, vec2(0.05, 0.05), 0, 0.1)).toBeUndefined();
    expect(insertPoint(mesh, vec2(-1, 5), 0, 0.1)).toBeUndefined();
    expect(mesh.triangleCount).toBe(2);
  });
});
