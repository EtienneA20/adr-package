import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pixelAt, shapeErrorOf } from "../../test-utils";
import { createPixelBuffer } from "./create-pixel-buffer";

describe("createPixelBuffer", () => {
  it("crée une image noire transparente ou d'une couleur unie", () => {
    const empty = createPixelBuffer(3, 2);
    expect(empty.data).toHaveLength(24);
    expect(empty.data.every((value) => value === 0)).toBe(true);
    const red = createPixelBuffer(2, 2, [255, 0, 0, 128]);
    expect(pixelAt(red, 1, 1)).toEqual([255, 0, 0, 128]);
  });

  it("refuse une dimension ou une composante invalide", () => {
    expect(shapeErrorOf(() => createPixelBuffer(0, 2))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      details: { name: "width" },
    });
    expect(shapeErrorOf(() => createPixelBuffer(2, 2.5))).toMatchObject({
      details: { name: "height" },
    });
    expect(shapeErrorOf(() => createPixelBuffer(2, 2, [0, 0, 256, 0]))).toMatchObject({
      details: { name: "fill" },
    });
  });
});
