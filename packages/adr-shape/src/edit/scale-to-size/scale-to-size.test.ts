import { describe, expect, it } from "vitest";

import { createCirclePath, createContour } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { pathBounds } from "../../measure";
import { maxArcDeviation, polygon, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { EAxis } from "../axis";
import { scaleToSize } from "./scale-to-size";

const rectangle = createContour(
  polygon("o", [vec2(0, 0), vec2(20, 0), vec2(20, 10), vec2(0, 10)]),
  [square("h", vec2(5, 2), 2, true)],
);

describe("scaleToSize", () => {
  it("met la largeur à la taille voulue en gardant les proportions", () => {
    const scaled = scaleToSize(rectangle, { axis: EAxis.X, size: 40 });
    expect(pathBounds(scaled.outer)).toEqual({ minX: 0, minY: 0, maxX: 40, maxY: 20 });
    expect(pathBounds(scaled.holes[0]!)).toEqual({ minX: 10, minY: 4, maxX: 14, maxY: 8 });
  });

  it("ne change que la hauteur sans proportionnalité, autour du point fixe donné", () => {
    const scaled = scaleToSize(rectangle, {
      axis: EAxis.Y,
      size: 30,
      proportional: false,
      origin: vec2(0, 10),
    });
    expect(pathBounds(scaled.outer)).toEqual({ minX: 0, minY: -20, maxX: 20, maxY: 10 });
  });

  it("garde les origines d'arc à proportions gardées, les supprime sinon", () => {
    const disc = createContour(createCirclePath(vec2(0, 0), 10));
    expect(maxArcDeviation(scaleToSize(disc, { axis: EAxis.X, size: 50 }).outer)).toBeLessThan(
      0.01,
    );
    const oval = scaleToSize(disc, { axis: EAxis.X, size: 50, proportional: false });
    expect(oval.outer.anchors.some((anchor) => anchor.arc)).toBe(false);
  });

  it("lève INVALID_ARGUMENT pour une taille non positive et INVALID_PATH pour une dimension nulle", () => {
    expect(() => scaleToSize(rectangle, { axis: EAxis.X, size: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    const flat = { outer: polygon("o", [vec2(0, 0), vec2(0, 5), vec2(0, 10)]), holes: [] };
    expect(() => scaleToSize(flat, { axis: EAxis.X, size: 10 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
