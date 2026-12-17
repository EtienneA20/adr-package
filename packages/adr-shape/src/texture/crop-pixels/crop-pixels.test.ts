import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { cropPixels } from "./crop-pixels";

const image = pixelImage(4, 3, (x, y) => [x, y, 0, 255]);

describe("cropPixels", () => {
  it("garde le rectangle demandé, sans modifier l'image", () => {
    const crop = cropPixels(image, { x: 1, y: 1, width: 2, height: 2 });
    expect([crop.width, crop.height]).toEqual([2, 2]);
    expect(pixelAt(crop, 0, 0)).toEqual([1, 1, 0, 255]);
    expect(pixelAt(crop, 1, 1)).toEqual([2, 2, 0, 255]);
    expect(pixelAt(image, 0, 0)).toEqual([0, 0, 0, 255]);
  });

  it("refuse un rectangle vide, non entier ou hors de l'image", () => {
    for (const rect of [
      { x: 0, y: 0, width: 0, height: 1 },
      { x: 0.5, y: 0, width: 1, height: 1 },
      { x: -1, y: 0, width: 1, height: 1 },
      { x: 3, y: 0, width: 2, height: 1 },
      { x: 0, y: 2, width: 1, height: 2 },
    ]) {
      expect(shapeErrorOf(() => cropPixels(image, rect))).toMatchObject({
        code: EShapeErrorCode.INVALID_ARGUMENT,
      });
    }
  });
});
