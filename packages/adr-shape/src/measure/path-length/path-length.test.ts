import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import {
  createCirclePath,
  createPath,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
import { starPathArbitrary } from "../../test-utils";
import { applyToPoint, applyToVector, rotationMatrix, translationMatrix } from "../../transform";
import { vec2 } from "../../vector";
import { pathLength } from "./path-length";

describe("pathLength", () => {
  it("mesure un rectangle, fermeture comprise", () => {
    expect(pathLength(createRectanglePath(vec2(0, 0), 30, 20))).toBeCloseTo(100, 10);
  });

  it("ne compte pas de fermeture pour un tracé ouvert", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(3, 4), vec2(3, 10)], { closed: false });
    expect(pathLength(path)).toBeCloseTo(11, 10);
  });

  it("mesure un cercle à la précision demandée", () => {
    const circle = createCirclePath(vec2(5, 5), 40, { tolerance: 1e-7 });
    expect(Math.abs(pathLength(circle, { precision: 1e-6 }) - 80 * Math.PI)).toBeLessThan(1e-5);
  });

  it("vaut 0 pour un tracé sans segment", () => {
    expect(pathLength(createPath([], false))).toBe(0);
  });

  it("est conservée par une translation et une rotation", async () => {
    await fc.assert(
      fc.property(
        starPathArbitrary({ curved: true }),
        fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
        (path, angle) => {
          const matrix = rotationMatrix(angle, vec2(3, -2));
          const moved = {
            ...path,
            anchors: path.anchors.map((anchor) => ({
              ...anchor,
              position: applyToPoint(
                translationMatrix(7, 1),
                applyToPoint(matrix, anchor.position),
              ),
              handleIn: applyToVector(matrix, anchor.handleIn),
              handleOut: applyToVector(matrix, anchor.handleOut),
            })),
          };
          expect(Math.abs(pathLength(moved) - pathLength(path))).toBeLessThan(2e-4);
        },
      ),
      { numRuns: 50 },
    );
  });

  it("lève INVALID_ARGUMENT pour une précision non positive", () => {
    expect(() => pathLength(createPath([], false), { precision: -1 })).toThrow("precision");
  });
});
