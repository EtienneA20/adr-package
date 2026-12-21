import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2, vec2Equals } from "../../vector";
import { applyToPoint } from "../apply-matrix";
import { IDENTITY_MATRIX } from "../matrix-2d";
import { rotationMatrix, scalingMatrix, translationMatrix } from "../matrix-factories";
import { invertMatrix, isMirroring, multiplyMatrices } from "./matrix-operations";

const coefficient = fc.double({ min: -100, max: 100, noNaN: true });
const matrix = fc.record({
  a: coefficient,
  b: coefficient,
  c: coefficient,
  d: coefficient,
  e: coefficient,
  f: coefficient,
});
const point = fc.record({ x: coefficient, y: coefficient });

describe("multiplyMatrices", () => {
  it("applique m2 puis m1", () => {
    const m = multiplyMatrices(translationMatrix(10, 0), rotationMatrix(Math.PI / 2));
    expect(vec2Equals(applyToPoint(m, vec2(1, 0)), vec2(10, 1))).toBe(true);
  });

  it("a l'identité pour élément neutre", () => {
    const m = scalingMatrix(2, 3, vec2(1, 1));
    expect(multiplyMatrices(IDENTITY_MATRIX, m)).toEqual(m);
    expect(multiplyMatrices(m, IDENTITY_MATRIX)).toEqual(m);
  });
});

describe("invertMatrix", () => {
  it("annule la transformation", async () => {
    await fc.assert(
      fc.property(matrix, point, (m, p) => {
        fc.pre(Math.abs(m.a * m.d - m.b * m.c) > 1e-3);
        const back = applyToPoint(invertMatrix(m), applyToPoint(m, p));
        expect(vec2Equals(back, p, 1e-4)).toBe(true);
      }),
    );
  });

  it("refuse une matrice singulière", () => {
    expect(() => invertMatrix(scalingMatrix(0, 1))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.SINGULAR_MATRIX }),
    );
  });

  it("refuse une matrice aux coefficients non finis", () => {
    expect(() => invertMatrix({ ...IDENTITY_MATRIX, a: Number.NaN })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.SINGULAR_MATRIX }),
    );
  });
});

describe("isMirroring", () => {
  it.each([
    [scalingMatrix(-1, 1), true],
    [scalingMatrix(1, -2), true],
    [scalingMatrix(-1, -1), false],
    [rotationMatrix(Math.PI), false],
    [IDENTITY_MATRIX, false],
  ])("détecte l'inversion d'orientation (%o → %s)", (m, expected) => {
    expect(isMirroring(m)).toBe(expected);
  });
});
