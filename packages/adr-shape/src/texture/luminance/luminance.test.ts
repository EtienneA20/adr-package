import { describe, expect, it } from "vitest";

import { pixelImage } from "../../test-utils";
import { luminanceOf, pixelLuminance } from "./luminance";

describe("luminance", () => {
  it("pèse le vert plus que le rouge et le bleu (BT.709)", () => {
    expect(pixelLuminance(255, 255, 255)).toBeCloseTo(1, 12);
    expect(pixelLuminance(0, 255, 0)).toBeCloseTo(0.7152, 12);
    expect([
      ...luminanceOf(pixelImage(2, 1, (x) => (x === 0 ? [255, 0, 0, 255] : [0, 0, 255, 255]))),
    ]).toEqual([0.2126, 0.0722].map((value) => expect.closeTo(value, 12) as number));
  });
});
