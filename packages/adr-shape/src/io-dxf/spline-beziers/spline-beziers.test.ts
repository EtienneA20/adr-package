import fc from "fast-check";
import { describe, expect, it } from "vitest";

import { bezierPoint } from "../../bezier";
import { vec2 } from "../../vector";
import { splineBeziers, splinePoint, type IBSpline } from "./spline-beziers";

const close = (a: { x: number; y: number }, b: { x: number; y: number }, digits = 9) => {
  expect(a.x).toBeCloseTo(b.x, digits);
  expect(a.y).toBeCloseTo(b.y, digits);
};

describe("splineBeziers", () => {
  it("rend tel quel un segment de Bézier cubique bloqué", () => {
    const controls = [vec2(0, 0), vec2(1, 2), vec2(3, 2), vec2(4, 0)];
    const [segment, ...rest] = splineBeziers({
      degree: 3,
      knots: [0, 0, 0, 0, 1, 1, 1, 1],
      controls,
    });
    expect(rest).toEqual([]);
    expect(segment).toEqual({ p0: controls[0], p1: controls[1], p2: controls[2], p3: controls[3] });
  });

  it("élève une polyligne (degré 1) et une parabole (degré 2) au degré 3", () => {
    const lines = splineBeziers({
      degree: 1,
      knots: [0, 0, 1, 2, 2],
      controls: [vec2(0, 0), vec2(5, 0), vec2(5, 5)],
    });
    expect(lines).toEqual([
      { p0: vec2(0, 0), p1: vec2(0, 0), p2: vec2(5, 0), p3: vec2(5, 0) },
      { p0: vec2(5, 0), p1: vec2(5, 0), p2: vec2(5, 5), p3: vec2(5, 5) },
    ]);
    const [parabola] = splineBeziers({
      degree: 2,
      knots: [0, 0, 0, 1, 1, 1],
      controls: [vec2(0, 0), vec2(3, 3), vec2(6, 0)],
    });
    close(parabola?.p1 ?? vec2(0, 0), vec2(2, 2));
    close(parabola?.p2 ?? vec2(0, 0), vec2(4, 2));
  });

  it("ignore les intervalles de nœuds vides", () => {
    const segments = splineBeziers({
      degree: 3,
      knots: [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2],
      controls: [
        vec2(0, 0),
        vec2(1, 1),
        vec2(2, 1),
        vec2(3, 0),
        vec2(4, -1),
        vec2(5, -1),
        vec2(6, 0),
      ],
    });
    expect(segments).toHaveLength(2);
    close(segments[0]?.p3 ?? vec2(0, 0), vec2(3, 0));
  });

  it("suit exactement la courbe de de Boor, pour des splines uniformes de degré 2 et 3", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 3 }),
        fc.array(fc.tuple(fc.integer({ min: -20, max: 20 }), fc.integer({ min: -20, max: 20 })), {
          minLength: 4,
          maxLength: 9,
        }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (degree, raw, s) => {
          const controls = raw.map(([x, y]) => vec2(x, y));
          const n = controls.length;
          const knots = Array.from({ length: n + degree + 1 }, (_, index) => index);
          const spline: IBSpline = { degree, knots, controls };
          const segments = splineBeziers(spline);
          expect(segments).toHaveLength(n - degree);
          const span = Math.min(Math.floor(s * segments.length), segments.length - 1);
          const local = s * segments.length - span;
          const segment = segments[span];
          if (segment === undefined) return;
          close(
            bezierPoint(segment, local),
            splinePoint(
              spline,
              controls.map(() => 1),
              degree + span + local,
            ),
            6,
          );
        },
      ),
    );
  });
});

describe("splinePoint", () => {
  it("suit un quart de cercle exact en spline rationnelle quadratique", () => {
    const spline = {
      degree: 2,
      knots: [0, 0, 0, 1, 1, 1],
      controls: [vec2(1, 0), vec2(1, 1), vec2(0, 1)],
    };
    for (const t of [0, 0.25, 0.5, 1]) {
      const { x, y } = splinePoint(spline, [1, Math.SQRT1_2, 1], t);
      expect(Math.hypot(x, y)).toBeCloseTo(1, 12);
    }
  });
});
