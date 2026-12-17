import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf } from "../../test-utils";
import { byteAt, indexAt, realAt } from "./texel";

describe("texel", () => {
  it("lit une valeur à un index valide", () => {
    expect(byteAt(Uint8ClampedArray.of(7, 9), 1)).toBe(9);
    expect(realAt(Float64Array.of(0.5), 0)).toBe(0.5);
    expect(indexAt(Int32Array.of(-3, 4), 0)).toBe(-3);
  });

  it("refuse un index hors limites", () => {
    expect(shapeErrorOf(() => byteAt(new Uint8ClampedArray(2), 2))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      details: { index: 2, length: 2 },
    });
    expect(shapeErrorOf(() => realAt(new Float64Array(1), -1))).toMatchObject({
      details: { index: -1 },
    });
    expect(shapeErrorOf(() => indexAt(new Int32Array(0), 0))).toMatchObject({
      details: { length: 0 },
    });
  });
});
