import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { vec2 } from "../vec2";
import { vec2Angle, vec2Distance, vec2Length, vec2Normalize } from "./vec2-metrics";

const coordinate = fc.double({ min: -1e4, max: 1e4, noNaN: true });

describe("vec2Length", () => {
  it("calcule la norme", () => {
    expect(vec2Length(vec2(3, 4))).toBe(5);
  });

  it("ne déborde pas pour de très grandes composantes", () => {
    expect(vec2Length(vec2(1e200, 1e200))).toBeCloseTo(Math.SQRT2 * 1e200, -185);
  });
});

describe("vec2Distance", () => {
  it("calcule la distance entre deux points", () => {
    expect(vec2Distance(vec2(1, 1), vec2(4, 5))).toBe(5);
  });

  it("est symétrique", async () => {
    await fc.assert(
      fc.property(coordinate, coordinate, coordinate, coordinate, (ax, ay, bx, by) => {
        expect(vec2Distance(vec2(ax, ay), vec2(bx, by))).toBe(
          vec2Distance(vec2(bx, by), vec2(ax, ay)),
        );
      }),
    );
  });
});

describe("vec2Normalize", () => {
  it("renvoie un vecteur de longueur 1", async () => {
    await fc.assert(
      fc.property(coordinate, coordinate, (x, y) => {
        fc.pre(Math.hypot(x, y) > 1e-6);
        expect(vec2Length(vec2Normalize(vec2(x, y)))).toBeCloseTo(1, 12);
      }),
    );
  });

  it("renvoie le vecteur nul (et non NaN) pour un vecteur nul", () => {
    expect(vec2Normalize(vec2(0, 0))).toEqual({ x: 0, y: 0 });
    expect(vec2Normalize(vec2(1e-12, 0))).toEqual({ x: 0, y: 0 });
  });
});

describe("vec2Angle", () => {
  it.each([
    [vec2(1, 0), 0],
    [vec2(0, 1), Math.PI / 2],
    [vec2(-1, 0), Math.PI],
    [vec2(-1, -0), Math.PI],
    [vec2(0, -1), -Math.PI / 2],
    [vec2(0, 0), 0],
  ])("renvoie l'angle de %o dans ]-π, π]", (v, expected) => {
    expect(vec2Angle(v)).toBeCloseTo(expected, 12);
  });
});
