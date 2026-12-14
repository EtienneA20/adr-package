import { describe, expect, it } from "vitest";

import { bezierSlice } from "../../bezier";
import { createAnchor, createPath } from "../../create";
import { bezierLength, closestPoint } from "../../measure";
import { vec2 } from "../../vector";
import { segmentMidpoint } from "./segment-midpoint";

describe("segmentMidpoint", () => {
  it("prend le milieu en longueur et non au paramètre 0,5", () => {
    // Poignées alignées mais inégales : t = 0,5 tombe loin du milieu.
    const segment = { p0: vec2(0, 0), p1: vec2(1, 0), p2: vec2(2, 0), p3: vec2(10, 0) };
    const midpoint = segmentMidpoint(segment);
    expect(midpoint.x).toBeCloseTo(5, 6);
    expect(midpoint.y).toBe(0);
  });

  it("partage une courbe en deux moitiés de même longueur", () => {
    const segment = { p0: vec2(0, 0), p1: vec2(0, 8), p2: vec2(3, 10), p3: vec2(12, 2) };
    const path = createPath(
      [
        createAnchor(segment.p0, { id: "s", handleOut: vec2(0, 8) }),
        createAnchor(segment.p3, { id: "e", handleIn: vec2(-9, 8) }),
      ],
      false,
    );
    const midpoint = segmentMidpoint(segment);
    const { distance, location } = closestPoint(path, midpoint, { precision: 1e-9 });
    expect(distance).toBeLessThan(1e-3);
    const firstHalf = bezierLength(bezierSlice(segment, 0, location.t));
    expect(firstHalf).toBeCloseTo(bezierLength(segment) / 2, 3);
  });

  it("rend le point de départ d'un segment réduit à un point", () => {
    const point = vec2(3, 4);
    expect(segmentMidpoint({ p0: point, p1: point, p2: point, p3: point })).toEqual(point);
  });
});
