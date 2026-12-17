import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { roughnessMapFromImage } from "./roughness-map-from-image";

const halves = pixelImage(16, 16, (x) => (x < 8 ? [30, 30, 30, 255] : [220, 220, 220, 255]));

describe("roughnessMapFromImage", () => {
  it("rend les zones sombres plus rugueuses, dans les bornes, en gris opaque", () => {
    const map = roughnessMapFromImage(halves);
    const dark = pixelAt(map, 3, 8);
    const light = pixelAt(map, 12, 8);
    expect(dark[0]).toBeGreaterThan(light[0] ?? 255);
    expect(dark[0]).toBe(dark[2]);
    expect(dark[3]).toBe(255);
    const values = [...map.data].filter((_, index) => index % 4 === 0);
    expect(Math.abs(Math.min(...values) - 0.2 * 255)).toBeLessThanOrEqual(1);
    expect(Math.abs(Math.max(...values) - 0.9 * 255)).toBeLessThanOrEqual(1);
  });

  it("inverse le sens et donne le milieu des bornes à une image uniforme", () => {
    const map = roughnessMapFromImage(halves, { invert: true, min: 0, max: 1 });
    expect(pixelAt(map, 3, 8)[0]).toBeLessThan(pixelAt(map, 12, 8)[0] ?? 0);
    expect(
      pixelAt(
        roughnessMapFromImage(
          pixelImage(4, 4, () => [9, 9, 9, 255]),
          { min: 0.4, max: 0.6 },
        ),
        0,
        0,
      )[0],
    ).toBe(128);
  });

  it("refuse des bornes hors de [0, 1] ou inversées", () => {
    for (const options of [{ min: -0.1 }, { max: 1.2 }, { min: 0.8, max: 0.5 }]) {
      expect(shapeErrorOf(() => roughnessMapFromImage(halves, options))).toMatchObject({
        code: EShapeErrorCode.INVALID_ARGUMENT,
      });
    }
  });
});
