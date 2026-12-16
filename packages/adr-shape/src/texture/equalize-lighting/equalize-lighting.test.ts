import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { equalizeLighting } from "./equalize-lighting";

describe("equalizeLighting", () => {
  it("efface un dégradé lent d'éclairage en gardant l'alpha", () => {
    // Loin des bords : le flou y replie l'image, et mélangerait les deux bouts du dégradé.
    const image = pixelImage(128, 8, (x) => [60 + x, 60 + x, 60 + x, 200]);
    const even = equalizeLighting(image, { radius: 6 });
    const red = (picture: typeof image, x: number) => pixelAt(picture, x, 4)[0] ?? 0;
    expect(Math.abs(red(even, 88) - red(even, 40))).toBeLessThan(
      (red(image, 88) - red(image, 40)) / 10,
    );
    expect(pixelAt(even, 0, 0)[3]).toBe(200);
  });

  it("garde une image uniforme, même noire", () => {
    expect(pixelAt(equalizeLighting(pixelImage(4, 4, () => [80, 120, 40, 255])), 2, 2)).toEqual([
      80, 120, 40, 255,
    ]);
    expect(pixelAt(equalizeLighting(pixelImage(4, 4, () => [0, 0, 0, 255])), 1, 1)).toEqual([
      0, 0, 0, 255,
    ]);
  });

  it("refuse un rayon nul", () => {
    expect(
      shapeErrorOf(() =>
        equalizeLighting(
          pixelImage(2, 2, () => [0, 0, 0, 0]),
          { radius: 0 },
        ),
      ),
    ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
  });
});
