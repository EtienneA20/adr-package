import { describe, expect, it } from "vitest";

import { cubicRange } from "./cubic-range";

describe("cubicRange", () => {
  it("renvoie les extrémités pour une cubique monotone", () => {
    expect(cubicRange([0, 1, 2, 3])).toEqual([0, 3]);
    expect(cubicRange([3, 2, 1, 0])).toEqual([0, 3]);
  });

  it("trouve les extremums intérieurs", () => {
    const [min, max] = cubicRange([0, 10, -10, 0]);
    // B(t) = 30t(1-t)(1-2t) : extremums ±10/(3√3)·… en t = (3 ± √3) / 6.
    const t = (3 - Math.sqrt(3)) / 6;
    const peak = 30 * t * (1 - t) * (1 - 2 * t);
    expect(max).toBeCloseTo(peak, 12);
    expect(min).toBeCloseTo(-peak, 12);
  });

  it("ignore les racines hors de ]0, 1[", () => {
    expect(cubicRange([0, 0, 0, 1])).toEqual([0, 1]);
  });
});
