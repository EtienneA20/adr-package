import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2, vec2Distance, vec2Equals } from "../../vector";
import { applyToPoint } from "../apply-matrix";
import { isMirroring, multiplyMatrices } from "../matrix-operations";
import { mirrorMatrix, rotationMatrix, scalingMatrix, translationMatrix } from "./matrix-factories";

const coordinate = fc.double({ min: -1e3, max: 1e3, noNaN: true });
const point = fc.record({ x: coordinate, y: coordinate });
const direction = point.filter((v) => Math.hypot(v.x, v.y) > 1e-3);

describe("translationMatrix", () => {
  it("déplace un point", () => {
    expect(applyToPoint(translationMatrix(5, -2), vec2(1, 1))).toEqual({ x: 6, y: -1 });
  });
});

describe("rotationMatrix", () => {
  it("tourne autour de l'origine par défaut", () => {
    expect(vec2Equals(applyToPoint(rotationMatrix(Math.PI / 2), vec2(1, 0)), vec2(0, 1))).toBe(
      true,
    );
  });

  it("laisse le centre de rotation fixe", async () => {
    await fc.assert(
      fc.property(point, fc.double({ min: -7, max: 7, noNaN: true }), (center, angle) => {
        expect(vec2Equals(applyToPoint(rotationMatrix(angle, center), center), center, 1e-9)).toBe(
          true,
        );
      }),
    );
  });
});

describe("scalingMatrix", () => {
  it("met à l'échelle depuis le point fixe", () => {
    expect(applyToPoint(scalingMatrix(2, 3, vec2(10, 10)), vec2(11, 11))).toEqual({ x: 12, y: 13 });
  });

  it("met à l'échelle depuis l'origine par défaut", () => {
    expect(applyToPoint(scalingMatrix(2, 0.5), vec2(3, 4))).toEqual({ x: 6, y: 2 });
  });
});

describe("mirrorMatrix", () => {
  it("symétrise par rapport à un axe vertical", () => {
    const axis = { point: vec2(10, 0), direction: vec2(0, 1) };
    expect(vec2Equals(applyToPoint(mirrorMatrix(axis), vec2(12, 3)), vec2(8, 3))).toBe(true);
  });

  it("est une involution qui conserve les distances et inverse l'orientation", async () => {
    await fc.assert(
      fc.property(point, direction, point, point, (origin, dir, p, q) => {
        const mirror = mirrorMatrix({ point: origin, direction: dir });
        const twice = multiplyMatrices(mirror, mirror);
        expect(vec2Equals(applyToPoint(twice, p), p, 1e-6)).toBe(true);
        expect(vec2Distance(applyToPoint(mirror, p), applyToPoint(mirror, q))).toBeCloseTo(
          vec2Distance(p, q),
          6,
        );
        expect(isMirroring(mirror)).toBe(true);
      }),
    );
  });

  it("refuse une direction nulle", () => {
    expect(() => mirrorMatrix({ point: vec2(0, 0), direction: vec2(0, 0) })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
