import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { vec2, vec2Equals } from "../vec2";
import { vec2Distance } from "../vec2-metrics";
import { vec2Perp, vec2Rotate } from "./vec2-rotation";

const coordinate = fc.double({ min: -1e3, max: 1e3, noNaN: true });
const point = fc.record({ x: coordinate, y: coordinate });
const angle = fc.double({ min: -10, max: 10, noNaN: true });

describe("vec2Perp", () => {
  it("tourne de +90°", () => {
    expect(vec2Perp(vec2(1, 0))).toEqual({ x: -0, y: 1 });
    expect(vec2Perp(vec2(0, 1))).toEqual({ x: -1, y: 0 });
  });
});

describe("vec2Rotate", () => {
  it("tourne un vecteur autour de l'origine", () => {
    expect(vec2Equals(vec2Rotate(vec2(1, 0), Math.PI / 2), vec2(0, 1))).toBe(true);
  });

  it("tourne un point autour d'un centre", () => {
    expect(vec2Equals(vec2Rotate(vec2(2, 1), Math.PI, vec2(1, 1)), vec2(0, 1))).toBe(true);
  });

  it("conserve la distance au centre", async () => {
    await fc.assert(
      fc.property(point, point, angle, (p, center, theta) => {
        expect(vec2Distance(vec2Rotate(p, theta, center), center)).toBeCloseTo(
          vec2Distance(p, center),
          8,
        );
      }),
    );
  });

  it("est annulée par la rotation opposée", async () => {
    await fc.assert(
      fc.property(point, point, angle, (p, center, theta) => {
        expect(vec2Equals(vec2Rotate(vec2Rotate(p, theta, center), -theta, center), p, 1e-8)).toBe(
          true,
        );
      }),
    );
  });
});
