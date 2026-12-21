import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { degreesToRadians, radiansToDegrees } from "./angle-conversion";

describe("degreesToRadians", () => {
  it.each([
    [0, 0],
    [90, Math.PI / 2],
    [-180, -Math.PI],
    [360, 2 * Math.PI],
  ])("convertit %s° en %s rad", (degrees, radians) => {
    expect(degreesToRadians(degrees)).toBeCloseTo(radians, 12);
  });
});

describe("radiansToDegrees", () => {
  it("convertit π/4 en 45°", () => {
    expect(radiansToDegrees(Math.PI / 4)).toBeCloseTo(45, 12);
  });

  it("est la réciproque de degreesToRadians", async () => {
    await fc.assert(
      fc.property(fc.double({ min: -1e4, max: 1e4, noNaN: true }), (degrees) => {
        expect(radiansToDegrees(degreesToRadians(degrees))).toBeCloseTo(degrees, 9);
      }),
    );
  });
});
