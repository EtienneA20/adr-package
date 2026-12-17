import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { noiseImage, shapeErrorOf } from "../../test-utils";
import { createVariants } from "./create-variants";

describe("createVariants", () => {
  it("réduit chaque variante à son plus grand côté, proportions gardées, sans agrandir", () => {
    const image = noiseImage(400, 100);
    const variants = createVariants(image, [1000, 200, 3]);
    expect(variants.map(({ size, image: { width, height } }) => [size, width, height])).toEqual([
      [1000, 400, 100],
      [200, 200, 50],
      [3, 3, 1],
    ]);
    expect(variants[0]?.image).toBe(image);
  });

  it("refuse une taille invalide", () => {
    expect(shapeErrorOf(() => createVariants(noiseImage(4, 4), [8, 0]))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      details: { name: "sizes[1]" },
    });
  });
});
