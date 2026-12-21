import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { TriangleMesh } from "./triangle-mesh";

/**
 * Carré unité coupé par sa diagonale 0 – 2, pourtour repéré.
 *
 * @returns La triangulation.
 */
function square(): TriangleMesh {
  const mesh = new TriangleMesh();
  for (const [x, y] of [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ] as const) {
    mesh.addVertex(x, y);
  }
  mesh.addTriangle(0, 1, 2);
  mesh.addTriangle(0, 2, 3);
  mesh.markBoundary();
  return mesh;
}

describe("TriangleMesh", () => {
  it("indexe les arêtes orientées et repère le pourtour", () => {
    const mesh = square();
    expect(mesh.triangleCount).toBe(2);
    expect(mesh.ownerOf(0, 2)).toBe(1);
    expect(mesh.ownerOf(2, 0)).toBe(0);
    expect(mesh.ownerOf(1, 0)).toBeUndefined();
    expect(mesh.hasEdge(2, 0)).toBe(true);
    expect(mesh.hasEdge(1, 3)).toBe(false);
    expect(mesh.apex(0, 1)).toBe(0);
    expect(mesh.isConstrained(1, 0)).toBe(true);
    expect(mesh.isConstrained(0, 2)).toBe(false);
    expect([0, 1, 2, 3].map((vertex) => mesh.nextOnBoundary(vertex))).toEqual([1, 2, 3, 0]);
    expect(mesh.edges()).toHaveLength(5);
  });

  it("refuse un sommet hors du pourtour et un sommet de trop", () => {
    const mesh = square();
    mesh.addVertex(0.5, 0.5);
    expect(() => mesh.nextOnBoundary(4)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    const small = new TriangleMesh(1);
    small.addVertex(0, 0);
    expect(() => small.addVertex(1, 1)).toThrow("Maillage trop dense");
  });

  it("bascule une arête intérieure", () => {
    const mesh = square();
    mesh.flip(0, 2);
    expect(mesh.hasEdge(0, 2)).toBe(false);
    expect(mesh.hasEdge(1, 3)).toBe(true);
    expect([mesh.vertices(0), mesh.vertices(1)]).toEqual([
      [1, 2, 3],
      [3, 0, 1],
    ]);
  });

  it("coupe une arête intérieure en quatre triangles", () => {
    const mesh = square();
    const middle = mesh.addVertex(0.5, 0.5);
    const outer = mesh.split(2, 0, middle);
    expect(mesh.triangleCount).toBe(4);
    expect(outer).toHaveLength(4);
    expect(mesh.hasEdge(0, 2)).toBe(false);
    expect(mesh.hasEdge(middle, 1)).toBe(true);
    expect(mesh.hasEdge(middle, 3)).toBe(true);
  });

  it("coupe une arête du pourtour dans les deux sens et reporte le chaînage", () => {
    const mesh = square();
    const bottom = mesh.addVertex(0.5, 0);
    mesh.split(0, 1, bottom);
    expect(mesh.nextOnBoundary(0)).toBe(bottom);
    expect(mesh.nextOnBoundary(bottom)).toBe(1);
    expect(mesh.isConstrained(bottom, 1)).toBe(true);
    const left = mesh.addVertex(0, 0.5);
    mesh.split(0, 3, left);
    expect(mesh.nextOnBoundary(3)).toBe(left);
    expect(mesh.nextOnBoundary(left)).toBe(0);
    expect(mesh.triangleCount).toBe(4);
  });

  it("reporte la contrainte d'une ligne de pli sans toucher au pourtour", () => {
    const mesh = square();
    mesh.constrain(0, 2);
    const middle = mesh.addVertex(0.5, 0.5);
    mesh.split(0, 2, middle);
    expect(mesh.isConstrained(0, middle)).toBe(true);
    expect(mesh.isConstrained(middle, 2)).toBe(true);
    expect(() => mesh.nextOnBoundary(middle)).toThrow();
  });

  it("découpe un triangle autour d'un sommet intérieur", () => {
    const mesh = square();
    mesh.takeTouched();
    const centre = mesh.addVertex(0.75, 0.25);
    expect(mesh.splitTriangle(0, centre)).toEqual([
      [0, 1],
      [1, 2],
      [2, 0],
    ]);
    expect(mesh.triangleCount).toBe(4);
    expect(mesh.requireOwner(0, 1)).toBe(0);
    expect(mesh.triangleAt(centre)).toBeGreaterThanOrEqual(0);
    expect([...mesh.takeTouched()].sort()).toEqual([0, 1, 2, 4]);
    expect(mesh.takeTouched().size).toBe(0);
  });

  it("liste une fois les arêtes qui partent de sommets donnés", () => {
    const mesh = square();
    // L'arête 0 → 1 du pourtour n'est rangée qu'à son origine.
    expect(mesh.edgesAround([1])).toEqual([[1, 2]]);
    expect(mesh.edgesAround([0, 1, 2, 3])).toHaveLength(5);
  });

  it("lève INVALID_ARGUMENT pour un triangle exigé absent", () => {
    const mesh = square();
    expect(() => mesh.requireOwner(1, 0)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => mesh.triangleAt(mesh.addVertex(5, 5))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("déplace un sommet et signale un triangle retourné", () => {
    const mesh = square();
    const center = mesh.addVertex(0.5, 0.4);
    mesh.splitTriangle(0, center);
    expect(mesh.isOnBoundary(0)).toBe(true);
    expect(mesh.isOnBoundary(center)).toBe(false);
    expect(mesh.hasConstraint(0)).toBe(true);
    expect(mesh.hasConstraint(center)).toBe(false);
    mesh.takeTouched();
    mesh.moveVertex(center, 0.6, 0.3);
    expect(mesh.takeTouched()).toEqual(new Set([center]));
    expect(mesh.isFanValid(center)).toBe(true);
    mesh.moveVertex(center, 0.6, -0.1);
    expect(mesh.isFanValid(center)).toBe(false);
  });
});
