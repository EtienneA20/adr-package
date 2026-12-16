import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { normalMapFromImage } from "./normal-map-from-image";

describe("normalMapFromImage", () => {
  it("donne une normale verticale sur une image uniforme", () => {
    expect(pixelAt(normalMapFromImage(pixelImage(4, 4, () => [90, 90, 90, 10])), 1, 1)).toEqual([
      128, 128, 255, 255,
    ]);
  });

  it("incline la normale à l'opposé de la montée, vert vers le haut (OpenGL)", () => {
    const rampRight = pixelImage(8, 8, (x) => [x * 30, x * 30, x * 30, 255]);
    expect(pixelAt(normalMapFromImage(rampRight), 3, 3)[0]).toBeLessThan(128);
    const rampDown = pixelImage(8, 8, (_, y) => [y * 30, y * 30, y * 30, 255]);
    const [, green] = pixelAt(normalMapFromImage(rampDown), 3, 3);
    expect(green).toBeGreaterThan(128);
    const [, directX] = pixelAt(normalMapFromImage(rampDown, { invertY: true }), 3, 3);
    expect(directX).toBeLessThan(128);
    const strong = pixelAt(normalMapFromImage(rampRight, { strength: 4 }), 3, 3)[0] ?? 0;
    expect(strong).toBeLessThan(pixelAt(normalMapFromImage(rampRight), 3, 3)[0] ?? 0);
  });

  it("refuse une intensité nulle", () => {
    expect(
      shapeErrorOf(() =>
        normalMapFromImage(
          pixelImage(2, 2, () => [0, 0, 0, 0]),
          { strength: 0 },
        ),
      ),
    ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
  });
});
