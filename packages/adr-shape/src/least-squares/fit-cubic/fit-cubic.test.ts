import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { bezierPoint, bezierSample, type ICubicBezier } from "../../bezier";
import { cubicArbitrary } from "../../test-utils";
import { vec2, vec2Distance, vec2Scale } from "../../vector";
import { chordLengthParams, fitCubic, fitError } from "./fit-cubic";

/**
 * Points régulièrement espacés en paramètre sur une cubique.
 *
 * @param curve - Cubique.
 * @param count - Nombre de points.
 * @returns Les points.
 */
function samples(curve: ICubicBezier, count = 20) {
  return Array.from({ length: count }, (_, index) => bezierPoint(curve, index / (count - 1)));
}

describe("chordLengthParams", () => {
  it("répartit les paramètres selon la longueur de corde", () => {
    expect(chordLengthParams([vec2(0, 0), vec2(1, 0), vec2(4, 0)])).toEqual([0, 0.25, 1]);
  });

  it("répartit uniformément des points confondus", () => {
    expect(chordLengthParams([vec2(1, 1), vec2(1, 1), vec2(1, 1)])).toEqual([0, 0.5, 1]);
    expect(chordLengthParams([vec2(1, 1)])).toEqual([0]);
  });
});

describe("fitCubic", () => {
  it("retrouve une cubique dont on connaît les tangentes", () => {
    const curve = { p0: vec2(0, 0), p1: vec2(0, 30), p2: vec2(40, 30), p3: vec2(40, 0) };
    const points = samples(curve);
    const fitted = fitCubic(points, vec2(0, 1), vec2(0, 1));
    expect(fitError(fitted.curve, points, fitted.params).distance).toBeLessThan(0.05);
  });

  it("approche de près toute cubique régulière", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(100), (curve) => {
        const start = bezierSample(curve, 0).tangent;
        const end = vec2Scale(bezierSample(curve, 1).tangent, -1);
        fc.pre(vec2Distance(curve.p0, curve.p3) > 1);
        const points = samples(curve, 40);
        const fitted = fitCubic(points, start, end);
        const naive = fitCubic(points, start, end, chordLengthParams(points));
        expect(fitted.params).toHaveLength(points.length);
        expect(fitError(fitted.curve, points, fitted.params).distance).toBeLessThanOrEqual(
          fitError(naive.curve, points, naive.params).distance + 1e-9,
        );
      }),
      { numRuns: 50 },
    );
  });

  it("prend le tiers de la corde quand le système est dégénéré", () => {
    const { curve } = fitCubic([vec2(0, 0), vec2(9, 0)], vec2(1, 0), vec2(-1, 0));
    expect(curve.p1).toEqual(vec2(3, 0));
    expect(curve.p2).toEqual(vec2(6, 0));
  });

  it("prend le tiers de la corde quand une longueur serait négative", () => {
    const points = [vec2(0, 0), vec2(-2, 1), vec2(-2, 2), vec2(10, 3), vec2(9, 0)];
    const { curve } = fitCubic(points, vec2(1, 0), vec2(-1, 0));
    expect(curve.p1).toEqual(vec2(3, 0));
  });
});

describe("fitError", () => {
  it("donne l'écart maximal et le point concerné", () => {
    const curve = { p0: vec2(0, 0), p1: vec2(1, 0), p2: vec2(2, 0), p3: vec2(3, 0) };
    expect(fitError(curve, [vec2(0, 0), vec2(1.5, 2), vec2(3, 0)], [0, 0.5, 1])).toEqual({
      distance: 2,
      index: 1,
    });
  });
});
