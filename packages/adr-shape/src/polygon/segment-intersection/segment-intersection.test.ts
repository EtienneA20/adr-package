import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { pointArbitrary } from "../../test-utils";
import {
  vec2,
  vec2Add,
  vec2Distance,
  vec2Dot,
  vec2Lerp,
  vec2Perp,
  vec2Sub,
  type IVec2,
} from "../../vector";
import { segmentIntersection } from "./segment-intersection";

/**
 * Distance d'un point à un segment.
 *
 * @param p - Point.
 * @param a - Début du segment.
 * @param b - Fin du segment.
 * @returns La distance.
 */
function distanceToSegment(p: IVec2, a: IVec2, b: IVec2): number {
  const ab = vec2Sub(b, a);
  const u = Math.min(1, Math.max(0, vec2Dot(vec2Sub(p, a), ab) / vec2Dot(ab, ab)));
  return vec2Distance(p, vec2Lerp(a, b, u));
}

describe("segmentIntersection", () => {
  it("trouve le point de croisement", () => {
    expect(segmentIntersection(vec2(0, 0), vec2(10, 10), vec2(0, 10), vec2(10, 0))).toEqual(
      vec2(5, 5),
    );
  });

  it("détecte un contact en extrémité", () => {
    expect(segmentIntersection(vec2(0, 0), vec2(10, 0), vec2(10, 0), vec2(10, 5))).toEqual(
      vec2(10, 0),
    );
  });

  it("renvoie undefined pour des segments disjoints", () => {
    expect(segmentIntersection(vec2(0, 0), vec2(1, 1), vec2(0, 10), vec2(10, 0))).toBeUndefined();
    expect(segmentIntersection(vec2(0, 0), vec2(10, 0), vec2(5, 1), vec2(5, 5))).toBeUndefined();
  });

  it("distingue les parallèles des colinéaires", () => {
    expect(segmentIntersection(vec2(0, 0), vec2(10, 0), vec2(0, 1), vec2(10, 1))).toBeUndefined();
    expect(segmentIntersection(vec2(0, 0), vec2(10, 0), vec2(12, 0), vec2(20, 0))).toBeUndefined();
    expect(segmentIntersection(vec2(0, 0), vec2(10, 0), vec2(15, 0), vec2(5, 0))).toEqual(
      vec2(5, 0),
    );
  });

  it("renvoie un point situé sur les deux segments", async () => {
    await fc.assert(
      fc.property(
        pointArbitrary(),
        pointArbitrary(),
        pointArbitrary(),
        pointArbitrary(),
        (a0, a1, b0, b1) => {
          fc.pre(a0.x !== a1.x || a0.y !== a1.y);
          fc.pre(b0.x !== b1.x || b0.y !== b1.y);
          const point = segmentIntersection(a0, a1, b0, b1);
          if (point === undefined) return;
          expect(distanceToSegment(point, a0, a1)).toBeLessThan(1e-5);
          expect(distanceToSegment(point, b0, b1)).toBeLessThan(1e-5);
        },
      ),
    );
  });

  it("trouve le croisement de deux segments qui se coupent franchement", async () => {
    await fc.assert(
      fc.property(
        pointArbitrary(),
        pointArbitrary(),
        fc.double({ min: 0.05, max: 0.95, noNaN: true }),
        (a0, a1, t) => {
          fc.pre(vec2Distance(a0, a1) > 1);
          const middle = vec2Lerp(a0, a1, t);
          const normal = vec2Perp(vec2Sub(a1, a0));
          const point = segmentIntersection(
            a0,
            a1,
            vec2Add(middle, normal),
            vec2Sub(middle, normal),
          );
          expect(point && vec2Distance(point, middle)).toBeLessThan(1e-6);
        },
      ),
    );
  });
});
