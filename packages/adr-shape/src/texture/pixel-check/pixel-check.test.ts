import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf } from "../../test-utils";
import { assertInRange, assertPixelBuffer, assertPixelSide, MAX_PIXEL_SIDE } from "./pixel-check";

describe("pixel-check", () => {
  it("accepte une dimension entière de 1 au maximum, refuse les autres", () => {
    expect(() => {
      assertPixelSide(1, "w");
      assertPixelSide(MAX_PIXEL_SIDE, "w");
    }).not.toThrow();
    for (const value of [0, 1.5, MAX_PIXEL_SIDE + 1, Number.NaN]) {
      expect(
        shapeErrorOf(() => {
          assertPixelSide(value, "w");
        }),
      ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT, details: { name: "w" } });
    }
  });

  it("vérifie la taille des données d'un tampon", () => {
    expect(() => {
      assertPixelBuffer({ data: new Uint8ClampedArray(8), width: 2, height: 1 });
    }).not.toThrow();
    expect(
      shapeErrorOf(() => {
        assertPixelBuffer({ data: new Uint8ClampedArray(7), width: 2, height: 1 }, "source");
      }),
    ).toMatchObject({
      details: { name: "source.data", expected: 8, length: 7 },
    });
    const wrongType = {
      data: new Uint8Array(8) as unknown as Uint8ClampedArray,
      width: 2,
      height: 1,
    };
    expect(
      shapeErrorOf(() => {
        assertPixelBuffer(wrongType);
      }),
    ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
  });

  it("vérifie un nombre dans un intervalle fermé", () => {
    expect(() => {
      assertInRange(1, "x", { min: -1, max: 1 });
    }).not.toThrow();
    expect(
      shapeErrorOf(() => {
        assertInRange(1.5, "x", { min: -1, max: 1 });
      }),
    ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
    expect(
      shapeErrorOf(() => {
        assertInRange(Number.NaN, "x", { min: -1, max: 1 });
      }),
    ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
  });
});
