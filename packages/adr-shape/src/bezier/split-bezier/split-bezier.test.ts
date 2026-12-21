import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { cubicArbitrary, parameterArbitrary } from "../../test-utils";
import { vec2, vec2Equals } from "../../vector";
import { bezierPoint } from "../bezier-evaluation";
import { bezierSlice, splitBezier } from "./split-bezier";

const CURVE = { p0: vec2(0, 0), p1: vec2(0, 10), p2: vec2(20, 10), p3: vec2(20, 0) };

describe("splitBezier", () => {
  it("coupe au milieu d'un arc symétrique", () => {
    const [before, after] = splitBezier(CURVE, 0.5);
    expect(before.p3).toEqual({ x: 10, y: 7.5 });
    expect(after.p0).toEqual(before.p3);
    expect(before.p0).toEqual(CURVE.p0);
    expect(after.p3).toEqual(CURVE.p3);
  });

  it("conserve la forme : chaque moitié reparcourt la courbe d'origine", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(), parameterArbitrary(), parameterArbitrary(), (c, t, u) => {
        const [before, after] = splitBezier(c, t);
        expect(vec2Equals(bezierPoint(before, u), bezierPoint(c, t * u), 1e-7)).toBe(true);
        expect(vec2Equals(bezierPoint(after, u), bezierPoint(c, t + (1 - t) * u), 1e-7)).toBe(true);
      }),
    );
  });

  it("refuse un paramètre hors de [0, 1]", () => {
    expect(() => splitBezier(CURVE, 2)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
    );
  });
});

describe("bezierSlice", () => {
  it("reparcourt la courbe entre t0 et t1", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(), parameterArbitrary(), parameterArbitrary(), (c, a, b) => {
        const [t0, t1] = a <= b ? [a, b] : [b, a];
        const slice = bezierSlice(c, t0, t1);
        expect(vec2Equals(slice.p0, bezierPoint(c, t0), 1e-7)).toBe(true);
        expect(vec2Equals(slice.p3, bezierPoint(c, t1), 1e-7)).toBe(true);
        expect(vec2Equals(bezierPoint(slice, 0.5), bezierPoint(c, (t0 + t1) / 2), 1e-6)).toBe(true);
      }),
    );
  });

  it("réduit la portion [0, 0] au point de départ", () => {
    expect(bezierSlice(CURVE, 0, 0)).toEqual({
      p0: CURVE.p0,
      p1: CURVE.p0,
      p2: CURVE.p0,
      p3: CURVE.p0,
    });
  });

  it("refuse un début supérieur à la fin", () => {
    expect(() => bezierSlice(CURVE, 0.8, 0.2)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
    );
  });

  it("refuse un paramètre hors de [0, 1]", () => {
    expect(() => bezierSlice(CURVE, -1, 0.5)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
    );
  });
});
