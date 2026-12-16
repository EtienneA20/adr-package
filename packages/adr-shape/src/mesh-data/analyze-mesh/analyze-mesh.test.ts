import { describe, expect, it } from "vitest";

import { boxMesh } from "../../test-utils";
import { analyzeMesh } from "./analyze-mesh";

describe("analyzeMesh", () => {
  it("mesure un pavé étanche : volume, aire et boîte", () => {
    const report = analyzeMesh(boxMesh(2, 3, 4));
    expect(report.watertight).toBe(true);
    expect(report.boundaryEdges).toBe(0);
    expect(report.nonManifoldEdges).toBe(0);
    expect(report.volume).toBeCloseTo(24, 6);
    expect(report.area).toBeCloseTo(2 * (6 + 8 + 12), 6);
    expect(report.bounds).toEqual({ min: { x: 0, y: 0, z: 0 }, max: { x: 2, y: 3, z: 4 } });
  });

  it("compte les arêtes ouvertes d'un maillage percé", () => {
    const box = boxMesh();
    const open = { ...box, indices: box.indices.slice(6) };
    const report = analyzeMesh(open);
    expect(report.watertight).toBe(false);
    expect(report.boundaryEdges).toBe(4);
  });

  it("repère une arête parcourue deux fois dans le même sens", () => {
    const box = boxMesh();
    const doubled = {
      ...box,
      indices: Uint32Array.from([...box.indices, ...box.indices.slice(0, 3)]),
    };
    const report = analyzeMesh(doubled);
    expect(report.watertight).toBe(false);
    expect(report.nonManifoldEdges).toBeGreaterThan(0);
  });

  it("ignore les triangles dégénérés et soude à une tolérance", () => {
    const box = boxMesh();
    const shifted = Float32Array.from(box.positions, (value, index) =>
      index === 0 ? value + 1e-5 : value,
    );
    const nudged = { ...box, positions: shifted };
    expect(analyzeMesh(nudged).watertight).toBe(false);
    expect(analyzeMesh(nudged, 1e-3).watertight).toBe(true);
    const degenerate = { ...box, indices: Uint32Array.from([...box.indices, 0, 0, 1]) };
    expect(analyzeMesh(degenerate).watertight).toBe(true);
  });

  it("rend un bilan vide pour un maillage vide", () => {
    const empty = {
      positions: new Float32Array(),
      normals: new Float32Array(),
      uvs: new Float32Array(),
      indices: new Uint32Array(),
      groups: [],
    };
    expect(analyzeMesh(empty)).toEqual({
      watertight: false,
      boundaryEdges: 0,
      nonManifoldEdges: 0,
      volume: 0,
      area: 0,
      bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
    });
  });
});
