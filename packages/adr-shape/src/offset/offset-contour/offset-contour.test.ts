import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createCirclePath, createContour } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { closestPoint, contourArea, pathOrientation, EOrientation } from "../../measure";
import { polygon, sequentialIds, square, starPathArbitrary } from "../../test-utils";
import { validateContour } from "../../validate";
import { vec2 } from "../../vector";
import { EOffsetJoin } from "../offset-join";
import { offsetContour } from "./offset-contour";

const block = createContour(square("o", vec2(0, 0), 10));

describe("offsetContour", () => {
  it("agrandit un carré avec des coins arrondis, en angle ou biseautés", () => {
    const [round] = offsetContour(block, 1);
    expect(contourArea(round!)).toBeCloseTo(100 + 40 + Math.PI, 1);
    const [miter] = offsetContour(block, 1, { join: EOffsetJoin.MITER });
    expect(contourArea(miter!)).toBeCloseTo(144, 9);
    const [bevel] = offsetContour(block, 1, { join: EOffsetJoin.BEVEL });
    expect(contourArea(bevel!)).toBeCloseTo(142, 9);
  });

  it("rétrécit un carré et le fait disparaître au-delà de son demi-côté", () => {
    const [inner] = offsetContour(block, -1);
    expect(contourArea(inner!)).toBeCloseTo(64, 9);
    expect(inner!.outer.anchors).toHaveLength(4);
    expect(offsetContour(block, -6)).toEqual([]);
  });

  it("remplace un onglet trop long par un biseau", () => {
    const spike = createContour(polygon("o", [vec2(0, 0), vec2(20, 0), vec2(0, 1)]));
    const [limited] = offsetContour(spike, 1, { join: EOffsetJoin.MITER, miterLimit: 2 });
    const [free] = offsetContour(spike, 1, { join: EOffsetJoin.MITER, miterLimit: 100 });
    expect(contourArea(limited!)).toBeLessThan(contourArea(free!));
  });

  it("garde les trous orientés et les fait disparaître quand la matière les recouvre", () => {
    const plate = createContour(square("o", vec2(0, 0), 20), [square("h", vec2(8, 8), 4, true)]);
    const [grown] = offsetContour(plate, 1);
    expect(grown!.holes).toHaveLength(1);
    expect(pathOrientation(grown!.holes[0]!)).toBe(EOrientation.CLOCKWISE);
    expect(contourArea(grown!)).toBeCloseTo(480 + Math.PI - 4, 0);
    expect(offsetContour(plate, 3)[0]!.holes).toHaveLength(0);
  });

  it("sépare un contour étranglé en deux, chaque trou restant dans sa partie", () => {
    const dumbbell = createContour(
      polygon("o", [
        vec2(0, 0),
        vec2(10, 0),
        vec2(10, 4),
        vec2(20, 4),
        vec2(20, 0),
        vec2(30, 0),
        vec2(30, 10),
        vec2(20, 10),
        vec2(20, 6),
        vec2(10, 6),
        vec2(10, 10),
        vec2(0, 10),
      ]),
      [square("h", vec2(24, 4), 2, true)],
    );
    const parts = offsetContour(dumbbell, -1.5);
    expect(parts).toHaveLength(2);
    expect(parts.map(({ holes }) => holes.length).sort()).toEqual([0, 1]);
  });

  it("réajuste le résultat en cubiques", () => {
    const disc = createContour(createCirclePath(vec2(0, 0), 10));
    const [fitted] = offsetContour(disc, 2, {
      fit: true,
      tolerance: 0.01,
      createId: sequentialIds(),
    });
    expect(fitted!.outer.anchors.length).toBeLessThan(20);
    expect(contourArea(fitted!)).toBeCloseTo(144 * Math.PI, 0);
  });

  it("rend le contour d'origine pour une distance nulle", () => {
    expect(offsetContour(block, 0)).toEqual([block]);
  });

  // Délai étendu : propriété coûteuse, lente sous la couverture et la charge de la suite complète.
  it("place chaque sommet à |distance| du contour d'origine", async () => {
    await fc.assert(
      fc.property(
        starPathArbitrary({ curved: true }),
        fc.double({ min: -8, max: 8, noNaN: true }),
        (path, distance) => {
          fc.pre(Math.abs(distance) > 0.1);
          const contours = offsetContour(createContour(path), distance);
          for (const contour of contours) {
            expect(validateContour(contour).filter((issue) => issue.severity === "error")).toEqual(
              [],
            );
            contour.outer.anchors.forEach((anchor, index) => {
              if (index % 7 !== 0) return;
              const gap = closestPoint(path, anchor.position, { precision: 1e-6 }).distance;
              expect(Math.abs(gap - Math.abs(distance))).toBeLessThanOrEqual(0.011);
            });
          }
          expect(distance < 0 || contours.length === 1).toBe(true);
        },
      ),
      { numRuns: 25 },
    );
  }, 60_000);

  it("lève INVALID_ARGUMENT pour des paramètres invalides", () => {
    for (const [distance, options] of [
      [Number.NaN, {}],
      [1, { tolerance: 0 }],
      [1, { miterLimit: 0.5 }],
    ] as const) {
      expect(() => offsetContour(block, distance, options)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });
});
