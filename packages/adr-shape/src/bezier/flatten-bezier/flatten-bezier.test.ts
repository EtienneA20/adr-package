import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { cubicArbitrary, parameterArbitrary } from "../../test-utils";
import { type IVec2, vec2, vec2Distance, vec2Dot, vec2Sub } from "../../vector";
import { bezierPoint } from "../bezier-evaluation";
import { flattenBezier } from "./flatten-bezier";

/** Distance d'un point à une polyligne. */
function distanceToPolyline(point: IVec2, points: readonly IVec2[]): number {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const ab = vec2Sub(b, a);
    const length2 = vec2Dot(ab, ab);
    const t =
      length2 === 0 ? 0 : Math.min(1, Math.max(0, vec2Dot(vec2Sub(point, a), ab) / length2));
    best = Math.min(best, vec2Distance(point, vec2(a.x + ab.x * t, a.y + ab.y * t)));
  }
  return best;
}

const CURVE = { p0: vec2(0, 0), p1: vec2(0, 100), p2: vec2(200, 100), p3: vec2(200, 0) };

describe("flattenBezier", () => {
  it("garde les extrémités exactes et des paramètres croissants", () => {
    const { points, params } = flattenBezier(CURVE);
    expect(points[0]).toEqual(CURVE.p0);
    expect(points.at(-1)).toEqual(CURVE.p3);
    expect(params[0]).toBe(0);
    expect(params.at(-1)).toBe(1);
    expect(params.every((t, i) => i === 0 || t > params[i - 1]!)).toBe(true);
    expect(points).toHaveLength(params.length);
  });

  it("réduit un segment droit à ses deux extrémités", () => {
    const line = { p0: vec2(0, 0), p1: vec2(0, 0), p2: vec2(50, 0), p3: vec2(50, 0) };
    expect(flattenBezier(line).points).toEqual([line.p0, line.p3]);
  });

  it("ajoute des points quand la tolérance diminue", () => {
    const coarse = flattenBezier(CURVE, { tolerance: 1 }).points.length;
    const fine = flattenBezier(CURVE, { tolerance: 0.001 }).points.length;
    expect(fine).toBeGreaterThan(coarse);
  });

  it("reste à moins de la tolérance de la courbe en tout point", async () => {
    await fc.assert(
      fc.property(
        cubicArbitrary(500),
        fc.constantFrom(0.001, 0.01, 0.5),
        fc.array(parameterArbitrary(), { minLength: 5, maxLength: 5 }),
        (curve, tolerance, samples) => {
          const { points } = flattenBezier(curve, { tolerance });
          for (const t of samples) {
            expect(distanceToPolyline(bezierPoint(curve, t), points)).toBeLessThanOrEqual(
              tolerance * (1 + 1e-9),
            );
          }
        },
      ),
    );
  });

  it("met les points sur la courbe", () => {
    const { points, params } = flattenBezier(CURVE, { tolerance: 0.1 });
    points.forEach((point, i) => {
      expect(vec2Distance(point, bezierPoint(CURVE, params[i]!))).toBe(0);
    });
  });

  it("refuse une tolérance nulle", () => {
    expect(() => flattenBezier(CURVE, { tolerance: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("borne le nombre de segments d'une courbe démesurée", () => {
    const far = { p0: vec2(0, 0), p1: vec2(0, 1e12), p2: vec2(1e12, 1e12), p3: vec2(1e12, 0) };
    expect(flattenBezier(far).points).toHaveLength(20_001);
  });
});
