import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { noiseImage, pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { makeSeamless } from "./make-seamless";

/** Écart moyen entre deux colonnes (ou rangées) de pixels. */
const seam = (image: ReturnType<typeof noiseImage>, a: number, b: number, vertical: boolean) => {
  let total = 0;
  const count = vertical ? image.height : image.width;
  for (let k = 0; k < count; k++) {
    const p = vertical ? pixelAt(image, a, k) : pixelAt(image, k, a);
    const q = vertical ? pixelAt(image, b, k) : pixelAt(image, k, b);
    total += Math.abs((p[0] ?? 0) - (q[0] ?? 0));
  }
  return total / count;
};

describe("makeSeamless", () => {
  it("prend aux bords l'image décalée d'une demi-tuile et garde le centre", () => {
    const image = pixelImage(8, 8, (x, y) => [x * 30, y * 30, 0, 255]);
    const tile = makeSeamless(image);
    expect(pixelAt(tile, 0, 0)).toEqual(pixelAt(image, 4, 4));
    expect(pixelAt(tile, 7, 3)).toEqual(pixelAt(image, 3, 7));
    expect(pixelAt(tile, 4, 4)).toEqual(pixelAt(image, 4, 4));
  });

  it("raccorde les bords opposés aussi bien que des pixels voisins", () => {
    const image = pixelImage(32, 32, (x, y) => [x * 8, y * 8, 0, 255]);
    const tile = makeSeamless(image, { blend: 0.5 });
    expect(seam(image, 0, 31, true)).toBeGreaterThan(200);
    expect(seam(tile, 0, 31, true)).toBeLessThanOrEqual(seam(tile, 0, 1, true) + 8);
    expect(seam(tile, 0, 31, false)).toBeLessThanOrEqual(seam(tile, 0, 1, false) + 8);
  });

  it("refuse un fondu hors de ]0, 0,5]", () => {
    for (const blend of [0, 0.6, Number.NaN]) {
      expect(shapeErrorOf(() => makeSeamless(noiseImage(4, 4), { blend }))).toMatchObject({
        code: EShapeErrorCode.INVALID_ARGUMENT,
      });
    }
  });
});
