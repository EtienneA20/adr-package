import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { noiseImage, pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { createPixelBuffer } from "../create-pixel-buffer";
import { resizePixels } from "./resize-pixels";

describe("resizePixels", () => {
  it("réduit par moyenne de zone", () => {
    const stripes = pixelImage(4, 2, (x) => (x % 2 === 0 ? [0, 0, 0, 255] : [200, 100, 50, 255]));
    const half = resizePixels(stripes, 2, 1);
    expect(pixelAt(half, 0, 0)).toEqual([100, 50, 25, 255]);
    const third = resizePixels(
      pixelImage(3, 1, (x) => [x * 90, 0, 0, 255]),
      2,
      1,
    );
    expect(pixelAt(third, 0, 0)[0]).toBe(30);
    expect(pixelAt(third, 1, 0)[0]).toBe(150);
  });

  it("agrandit par interpolation bilinéaire, bords prolongés", () => {
    const pair = pixelImage(2, 1, (x) => [x * 200, 0, 0, 255]);
    expect(resizePixels(pair, 4, 1).data.filter((_, index) => index % 4 === 0)).toEqual(
      Uint8ClampedArray.of(0, 50, 150, 200),
    );
    expect(pixelAt(resizePixels(createPixelBuffer(1, 1, [9, 8, 7, 6]), 3, 2), 2, 1)).toEqual([
      9, 8, 7, 6,
    ]);
  });

  it("garde la moyenne d'une image réduite", async () => {
    await fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 24 }),
        fc.integer({ min: 2, max: 24 }),
        fc.integer({ min: 1, max: 1000 }),
        (width, height, seed) => {
          const image = noiseImage(width, height, seed);
          const small = resizePixels(image, Math.max(1, width >> 1), Math.max(1, height >> 1));
          const mean = ({ data }: { data: Uint8ClampedArray }) =>
            data.reduce((sum, value, index) => (index % 4 === 0 ? sum + value : sum), 0) /
            (data.length / 4);
          expect(Math.abs(mean(small) - mean(image))).toBeLessThan(1);
        },
      ),
    );
  });

  it("refuse une dimension invalide", () => {
    expect(shapeErrorOf(() => resizePixels(createPixelBuffer(2, 2), 0, 2))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
    });
  });
});
