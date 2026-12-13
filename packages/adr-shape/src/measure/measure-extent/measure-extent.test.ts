import { describe, expect, it } from "vitest";

import { createAnchor, createCirclePath, createPath, createRectanglePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { measureExtent } from "./measure-extent";

describe("measureExtent", () => {
  it("mesure la diagonale d'un carré", () => {
    const extent = measureExtent(createRectanglePath(vec2(0, 0), 10, 10), vec2(1, 1));
    expect(extent.min).toBeCloseTo(0, 12);
    expect(extent.max).toBeCloseTo(10 * Math.SQRT2, 12);
    expect(extent.size).toBeCloseTo(10 * Math.SQRT2, 12);
  });

  it("donne le diamètre d'un cercle dans toute direction", () => {
    const circle = createCirclePath(vec2(0, 0), 10, { tolerance: 1e-9 });
    for (const angle of [0, 0.3, 1, 2.5]) {
      expect(measureExtent(circle, vec2(Math.cos(angle), Math.sin(angle))).size).toBeCloseTo(20, 8);
    }
  });

  it("vaut 0 pour une ancre seule", () => {
    expect(measureExtent(createPath([createAnchor(vec2(2, 0))], false), vec2(3, 0))).toEqual({
      min: 2,
      max: 2,
      size: 0,
    });
  });

  it("lève INVALID_ARGUMENT pour une direction nulle", () => {
    expect(() => measureExtent(createRectanglePath(vec2(0, 0), 1, 1), vec2(0, 0))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("lève INVALID_PATH pour un tracé vide", () => {
    expect(() => measureExtent(createPath([], true), vec2(1, 0))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
