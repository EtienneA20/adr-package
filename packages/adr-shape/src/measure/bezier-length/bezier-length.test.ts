import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { splitBezier, type ICubicBezier } from "../../bezier";
import { createArcPath } from "../../create";
import { pathSegments } from "../../path";
import { cubicArbitrary, parameterArbitrary } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { bezierLength } from "./bezier-length";

const QUARTER: ICubicBezier = {
  p0: vec2(10, 0),
  p1: vec2(10, 5.5228474983),
  p2: vec2(5.5228474983, 10),
  p3: vec2(0, 10),
};

describe("bezierLength", () => {
  it("mesure exactement un segment droit", () => {
    expect(bezierLength({ p0: vec2(0, 0), p1: vec2(1, 0), p2: vec2(2, 0), p3: vec2(3, 0) })).toBe(
      3,
    );
    expect(
      bezierLength({ p0: vec2(0, 0), p1: vec2(1, 1), p2: vec2(2, 2), p3: vec2(3, 3) }),
    ).toBeCloseTo(3 * Math.SQRT2, 12);
  });

  it("mesure un quart de cercle à la précision demandée", () => {
    // L'approximation cubique standard s'écarte du cercle de 0,03 % au plus.
    const length = bezierLength(QUARTER, { precision: 1e-8 });
    expect(length).toBeGreaterThan(15.7);
    expect(length).toBeLessThan(15.711);
    expect(Math.abs(bezierLength(QUARTER) - length)).toBeLessThan(1e-4);
  });

  it("mesure un arc construit par createArcPath comme l'arc exact", () => {
    const path = createArcPath(
      { center: vec2(0, 0), radius: 50, startAngle: 0, sweepAngle: Math.PI },
      { tolerance: 1e-6 },
    );
    const total = pathSegments(path).reduce((sum, segment) => sum + bezierLength(segment), 0);
    expect(total).toBeCloseTo(50 * Math.PI, 4);
  });

  it("converge sur un rebroussement (vitesse nulle)", () => {
    const cusp: ICubicBezier = {
      p0: vec2(0, 0),
      p1: vec2(10, 10),
      p2: vec2(0, 10),
      p3: vec2(10, 0),
    };
    const coarse = bezierLength(cusp, { precision: 1e-3 });
    const fine = bezierLength(cusp, { precision: 1e-9 });
    expect(Math.abs(coarse - fine)).toBeLessThan(1e-3);
  });

  it("s'arrête à la profondeur maximale pour une précision inatteignable", () => {
    const length = bezierLength(QUARTER, { precision: 1e-300 });
    expect(length).toBeCloseTo(bezierLength(QUARTER, { precision: 1e-8 }), 7);
  });

  it("est encadrée par la corde et le polygone de contrôle", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(), (curve) => {
        const length = bezierLength(curve);
        const polygon =
          vec2Distance(curve.p0, curve.p1) +
          vec2Distance(curve.p1, curve.p2) +
          vec2Distance(curve.p2, curve.p3);
        expect(length).toBeGreaterThanOrEqual(vec2Distance(curve.p0, curve.p3));
        expect(length).toBeLessThanOrEqual(polygon);
      }),
    );
  });

  it("est additive par découpe", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(), parameterArbitrary(), (curve, t) => {
        const [left, right] = splitBezier(curve, t);
        const options = { precision: 1e-6 };
        expect(
          Math.abs(
            bezierLength(left, options) +
              bezierLength(right, options) -
              bezierLength(curve, options),
          ),
        ).toBeLessThan(3e-6);
      }),
    );
    // Précision fine sur 100 courbes : long sous la couverture, quand toute la suite tourne.
  }, 60_000);

  it("lève INVALID_ARGUMENT pour une précision non positive", () => {
    expect(() => bezierLength(QUARTER, { precision: 0 })).toThrow("precision");
  });
});
