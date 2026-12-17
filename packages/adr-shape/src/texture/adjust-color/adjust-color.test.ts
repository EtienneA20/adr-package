import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { adjustColor } from "./adjust-color";

const swatch = pixelImage(1, 1, () => [200, 100, 50, 77]);

describe("adjustColor", () => {
  it("ne change rien sans réglage, et garde l'alpha", () => {
    expect(pixelAt(adjustColor(swatch, {}), 0, 0)).toEqual([200, 100, 50, 77]);
  });

  it("règle luminosité, contraste, saturation et gamma", () => {
    expect(pixelAt(adjustColor(swatch, { brightness: 1 }), 0, 0)).toEqual([255, 255, 255, 77]);
    expect(pixelAt(adjustColor(swatch, { contrast: -1 }), 0, 0).slice(0, 3)).toEqual([
      128, 128, 128,
    ]);
    expect(pixelAt(adjustColor(swatch, { contrast: 1 }), 0, 0).slice(0, 3)).toEqual([255, 0, 0]);
    const gray = pixelAt(adjustColor(swatch, { saturation: -1 }), 0, 0);
    expect(gray[0]).toBe(gray[1]);
    expect(gray[1]).toBe(gray[2]);
    expect(pixelAt(adjustColor(swatch, { gamma: 2 }), 0, 0)[1]).toBeGreaterThan(100);
  });

  it("refuse un réglage hors bornes", () => {
    for (const adjustment of [
      { brightness: 2 },
      { contrast: -1.1 },
      { saturation: Number.NaN },
      { gamma: 0 },
    ]) {
      expect(shapeErrorOf(() => adjustColor(swatch, adjustment))).toMatchObject({
        code: EShapeErrorCode.INVALID_ARGUMENT,
      });
    }
  });
});
