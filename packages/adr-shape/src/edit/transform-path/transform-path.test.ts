import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createCirclePath, createContour } from "../../create";
import { pathLength, signedArea } from "../../measure";
import { arcPathArbitrary, maxArcDeviation, square, starPathArbitrary } from "../../test-utils";
import {
  mirrorMatrix,
  multiplyMatrices,
  rotationMatrix,
  scalingMatrix,
  translationMatrix,
} from "../../transform";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2 } from "../../vector";
import { transformContour, transformPath } from "./transform-path";

const angle = fc.double({ min: -Math.PI, max: Math.PI, noNaN: true });

describe("transformPath", () => {
  it("conserve longueur et aire par translation et rotation", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), angle, (path, theta) => {
        const matrix = multiplyMatrices(
          translationMatrix(12, -7),
          rotationMatrix(theta, vec2(3, 4)),
        );
        const moved = transformPath(path, matrix);
        expect(pathLength(moved)).toBeCloseTo(pathLength(path), 3);
        expect(signedArea(moved)).toBeCloseTo(signedArea(path), 6);
      }),
      { numRuns: 40 },
    );
  });

  it("inverse l'orientation par un miroir", () => {
    const mirrored = transformPath(
      square("o", vec2(0, 0), 4),
      mirrorMatrix({ point: vec2(0, 0), direction: vec2(0, 1) }),
    );
    expect(signedArea(mirrored)).toBeCloseTo(-16, 12);
  });

  it("transforme les origines d'arc par une similitude", async () => {
    await fc.assert(
      fc.property(
        arcPathArbitrary(),
        angle,
        fc.double({ min: 0.5, max: 3, noNaN: true }),
        fc.boolean(),
        (path, theta, scale, mirror) => {
          let matrix = multiplyMatrices(rotationMatrix(theta), scalingMatrix(scale, scale));
          if (mirror)
            matrix = multiplyMatrices(
              mirrorMatrix({ point: vec2(5, 5), direction: vec2(1, 2) }),
              matrix,
            );
          const moved = transformPath(path, matrix);
          expect(moved.anchors.filter((a) => a.arc)).toHaveLength(
            path.anchors.filter((a) => a.arc).length,
          );
          expect(maxArcDeviation(moved)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * scale * 1.01);
        },
      ),
    );
  });

  it("supprime les origines d'arc par une échelle non uniforme", () => {
    const ellipse = transformPath(createCirclePath(vec2(0, 0), 10), scalingMatrix(2, 1));
    expect(ellipse.anchors.some((anchor) => anchor.arc)).toBe(false);
    const flat = transformPath(createCirclePath(vec2(0, 0), 10), scalingMatrix(0, 0));
    expect(flat.anchors.some((anchor) => anchor.arc)).toBe(false);
  });
});

describe("transformContour", () => {
  it("rétablit l'orientation après un miroir", () => {
    const contour = createContour(square("o", vec2(0, 0), 10), [square("h", vec2(2, 2), 2, true)]);
    const mirrored = transformContour(
      contour,
      mirrorMatrix({ point: vec2(0, 0), direction: vec2(0, 1) }),
    );
    expect(signedArea(mirrored.outer)).toBeCloseTo(100, 12);
    expect(signedArea(mirrored.holes[0]!)).toBeCloseTo(-4, 12);
    const moved = transformContour(contour, translationMatrix(1, 1));
    expect(moved.outer.anchors[0]?.position).toEqual(vec2(1, 1));
  });
});
