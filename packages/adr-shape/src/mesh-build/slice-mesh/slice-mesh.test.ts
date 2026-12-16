import { describe, expect, it } from "vitest";

import { polygonArea } from "../../polygon";
import { boxMesh } from "../../test-utils";
import { vec2 } from "../../vector";
import { sliceMesh } from "./slice-mesh";

describe("sliceMesh", () => {
  it("coupe un pavé en un rectangle orienté dans le sens trigonométrique", () => {
    const polygons = sliceMesh(boxMesh(4, 6, 2), { origin: vec2(-1, 3), direction: vec2(1, 0) });
    expect(polygons).toHaveLength(1);
    const [polygon = []] = polygons;
    expect(polygonArea(polygon)).toBeCloseTo(8, 12);
    expect(Math.min(...polygon.map(({ x }) => x))).toBeCloseTo(1, 12);
    expect(Math.max(...polygon.map(({ x }) => x))).toBeCloseTo(5, 12);
    expect(Math.max(...polygon.map(({ y }) => y))).toBeCloseTo(2, 12);
  });

  it("donne autant de polygones que de pièces traversées", () => {
    const box = boxMesh(1, 1, 1);
    const shifted = { ...box, positions: box.positions.map((v, i) => (i % 3 === 0 ? v + 3 : v)) };
    const both = {
      ...box,
      positions: Float32Array.from([...box.positions, ...shifted.positions]),
      indices: Uint32Array.from([...box.indices, ...box.indices.map((i) => i + 24)]),
    };
    const polygons = sliceMesh(both, { origin: vec2(0, 0.5), direction: vec2(1, 0) });
    expect(polygons.map((polygon) => polygonArea(polygon))).toEqual([1, 1]);
  });

  it("ne coupe pas un plan qui passe par une face (sommets comptés du côté positif)", () => {
    expect(sliceMesh(boxMesh(), { origin: vec2(0, 0), direction: vec2(1, 0) })).toEqual([]);
  });

  it("referme la coupe d'un plan qui passe par des sommets", () => {
    const direction = vec2(Math.SQRT1_2, Math.SQRT1_2);
    const [polygon = []] = sliceMesh(boxMesh(2, 2, 1), { origin: vec2(0, 0), direction });
    expect(polygonArea(polygon)).toBeCloseTo(2 * Math.SQRT2, 6);
  });
});
