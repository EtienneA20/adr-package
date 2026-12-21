import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { cubicArbitrary, parameterArbitrary } from "../../test-utils";
import { vec2, vec2Dot, vec2Equals, vec2Length } from "../../vector";
import { bezierDerivative, bezierPoint, bezierSample } from "./bezier-evaluation";

/** Quart de cercle de rayon 10 (approximation cubique standard, k = 0,5523). */
const K = (4 / 3) * (Math.SQRT2 - 1);
const QUARTER = { p0: vec2(10, 0), p1: vec2(10, 10 * K), p2: vec2(10 * K, 10), p3: vec2(0, 10) };
const LINE = { p0: vec2(0, 0), p1: vec2(1, 0), p2: vec2(2, 0), p3: vec2(3, 0) };

describe("bezierPoint", () => {
  it("passe par les extrémités", () => {
    expect(bezierPoint(QUARTER, 0)).toEqual(QUARTER.p0);
    expect(bezierPoint(QUARTER, 1)).toEqual(QUARTER.p3);
  });

  it("suit le cercle au millième près", () => {
    const middle = bezierPoint(QUARTER, 0.5);
    expect(vec2Length(middle)).toBeCloseTo(10, 2);
  });

  it("refuse un paramètre hors de [0, 1]", () => {
    expect(() => bezierPoint(QUARTER, 1.5)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
    );
  });
});

describe("bezierDerivative", () => {
  it("vaut 3 × (p1 − p0) au départ et 3 × (p3 − p2) à l'arrivée", () => {
    expect(bezierDerivative(LINE, 0)).toEqual({ x: 3, y: 0 });
    expect(bezierDerivative(LINE, 1)).toEqual({ x: 3, y: 0 });
  });

  it("approche la différence finie de bezierPoint", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(100), fc.double({ min: 0.01, max: 0.99, noNaN: true }), (c, t) => {
        const h = 1e-6;
        const a = bezierPoint(c, t - h);
        const b = bezierPoint(c, t + h);
        const numeric = vec2((b.x - a.x) / (2 * h), (b.y - a.y) / (2 * h));
        expect(vec2Equals(bezierDerivative(c, t), numeric, 1e-3)).toBe(true);
      }),
    );
  });

  it("refuse un paramètre hors de [0, 1]", () => {
    expect(() => bezierDerivative(LINE, -0.1)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
    );
  });
});

describe("bezierSample", () => {
  it("donne une courbure proche de 1/rayon sur un arc, positive à gauche", () => {
    // La cubique standard s'écarte du cercle de quelques millièmes : courbure à 2 % près.
    expect(bezierSample(QUARTER, 0.5).curvature).toBeGreaterThan(0.098);
    expect(bezierSample(QUARTER, 0.5).curvature).toBeLessThan(0.102);
  });

  it("donne une courbure nulle sur une droite", () => {
    const sample = bezierSample(LINE, 0.3);
    expect(sample.curvature).toBe(0);
    expect(sample.tangent).toEqual({ x: 1, y: 0 });
    expect(vec2Equals(sample.normal, vec2(0, 1))).toBe(true);
  });

  it("fournit une tangente et une normale unitaires et orthogonales", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(100), parameterArbitrary(), (c, t) => {
        fc.pre(vec2Length(vec2(c.p3.x - c.p0.x, c.p3.y - c.p0.y)) > 1e-3);
        const { tangent, normal } = bezierSample(c, t);
        if (tangent.x === 0 && tangent.y === 0) return;
        expect(vec2Length(tangent)).toBeCloseTo(1, 9);
        expect(vec2Dot(tangent, normal)).toBeCloseTo(0, 9);
      }),
    );
  });

  it("prend la direction limite quand la poignée est nulle", () => {
    const curve = { p0: vec2(0, 0), p1: vec2(0, 0), p2: vec2(10, 10), p3: vec2(20, 0) };
    const start = bezierSample(curve, 0);
    expect(vec2Equals(start.tangent, vec2(Math.SQRT1_2, Math.SQRT1_2), 1e-3)).toBe(true);
    expect(start.curvature).toBe(0);
  });

  it("prend la direction d'arrivée quand la poignée d'arrivée est nulle", () => {
    const curve = { p0: vec2(0, 0), p1: vec2(10, 10), p2: vec2(20, 0), p3: vec2(20, 0) };
    const end = bezierSample(curve, 1);
    expect(vec2Equals(end.tangent, vec2(Math.SQRT1_2, -Math.SQRT1_2), 1e-3)).toBe(true);
  });

  it("donne une tangente nulle pour un segment réduit à un point", () => {
    const point = vec2(5, 5);
    const sample = bezierSample({ p0: point, p1: point, p2: point, p3: point }, 0.5);
    expect(sample.tangent).toEqual({ x: 0, y: 0 });
  });

  it("se rabat sur la corde quand la courbe s'arrête localement", () => {
    const curve = { p0: vec2(0, 0), p1: vec2(0, 0), p2: vec2(0, 0), p3: vec2(10, 0) };
    expect(bezierSample(curve, 0).tangent).toEqual({ x: 1, y: 0 });
  });
});
