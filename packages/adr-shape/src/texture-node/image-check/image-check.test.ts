import { describe, expect, it } from "vitest";

import { EShapeErrorCode, ShapeError } from "../../errors";
import { assertImageFormat, assertQuality, assertRawImage } from "./image-check";

/**
 * Nom du paramètre refusé par `run`, ou `undefined` si `run` n'a pas levé d'`INVALID_ARGUMENT`.
 *
 * @param run - Contrôle à exécuter.
 * @returns Le nom du paramètre refusé.
 */
function rejectedName(run: () => void): unknown {
  try {
    run();
  } catch (error) {
    return error instanceof ShapeError && error.code === EShapeErrorCode.INVALID_ARGUMENT
      ? error.details.name
      : undefined;
  }
  return undefined;
}

describe("assertRawImage", () => {
  it("accepte un tampon RGBA cohérent", () => {
    expect(() => {
      assertRawImage({ data: new Uint8ClampedArray(2 * 3 * 4), width: 2, height: 3 });
    }).not.toThrow();
  });

  it("refuse des dimensions nulles, négatives ou non entières", () => {
    const data = new Uint8ClampedArray(8);
    expect(
      rejectedName(() => {
        assertRawImage({ data, width: 0, height: 2 });
      }),
    ).toBe("width");
    expect(
      rejectedName(() => {
        assertRawImage({ data, width: 1.5, height: 2 });
      }),
    ).toBe("width");
    expect(
      rejectedName(() => {
        assertRawImage({ data, width: 2, height: -1 });
      }),
    ).toBe("height");
  });

  it("refuse un tampon dont la taille ne vaut pas largeur × hauteur × 4", () => {
    expect(
      rejectedName(() => {
        assertRawImage({ data: new Uint8ClampedArray(6), width: 2, height: 1 });
      }),
    ).toBe("data.length");
  });
});

describe("assertImageFormat", () => {
  it("accepte png et webp, refuse les autres formats", () => {
    expect(() => {
      assertImageFormat("png");
      assertImageFormat("webp");
    }).not.toThrow();
    expect(
      rejectedName(() => {
        assertImageFormat("jpeg");
      }),
    ).toBe("format");
  });
});

describe("assertQuality", () => {
  it("accepte les entiers de 1 à 100 et refuse le reste", () => {
    expect(() => {
      assertQuality(1);
      assertQuality(100);
    }).not.toThrow();
    for (const quality of [0, 101, 50.5, Number.NaN]) {
      expect(
        rejectedName(() => {
          assertQuality(quality);
        }),
      ).toBe("quality");
    }
  });
});
