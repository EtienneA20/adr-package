import { describe, expect, it } from "vitest";

import { boxRadii, gaussianBlur } from "./gaussian-blur";

describe("gaussianBlur", () => {
  it("choisit trois boîtes dont la variance approche celle de la gaussienne", () => {
    for (const sigma of [1, 2.5, 10, 40]) {
      const radii = boxRadii(sigma);
      expect(radii).toHaveLength(3);
      const variance = radii.reduce((sum, r) => sum + ((2 * r + 1) ** 2 - 1) / 12, 0);
      expect(Math.sqrt(variance)).toBeCloseTo(sigma, 0);
    }
  });

  it("garde la somme et étale une impulsion, bords repliés", () => {
    const grid = { width: 9, height: 7 };
    const impulse = new Float64Array(63);
    impulse[0] = 1;
    const blurred = gaussianBlur(impulse, grid, 1.5);
    expect(blurred.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
    expect(blurred[8]).toBeCloseTo(blurred[1] ?? 0, 12);
    expect(blurred[0]).toBeGreaterThan(blurred[1] ?? 1);
  });

  it("accepte un rayon plus grand que l'image", () => {
    const values = Float64Array.from({ length: 6 }, (_, index) => index);
    const blurred = gaussianBlur(values, { width: 3, height: 2 }, 20);
    expect(blurred.every((value) => Math.abs(value - 2.5) < 0.2)).toBe(true);
  });
});
