import { describe, expect, it } from "vitest";

import { createDistanceField } from "./distance-field";

describe("createDistanceField", () => {
  it("mesure la distance exacte au segment le plus proche, dans la limite", () => {
    const field = createDistanceField(
      [
        {
          points: [
            { x: 0, y: 0 },
            { x: 100, y: 0 },
          ],
          closed: false,
        },
      ],
      5,
    );
    expect(field(50, 3)).toBeCloseTo(3, 12);
    expect(field(-3, 3)).toBeCloseTo(Math.sqrt(18), 12);
    expect(field(-3, 4)).toBe(Infinity);
    expect(field(50, 6)).toBe(Infinity);
    expect(field(-40, -40)).toBe(Infinity);
  });

  it("ferme une polyligne fermée et accepte un point isolé", () => {
    const square = createDistanceField(
      [
        {
          points: [
            { x: 0, y: 0 },
            { x: 10, y: 0 },
            { x: 10, y: 10 },
            { x: 0, y: 10 },
          ],
          closed: true,
        },
      ],
      20,
    );
    expect(square(-2, 5)).toBeCloseTo(2, 12);
    expect(square(5, 5)).toBeCloseTo(5, 12);
    const dot = createDistanceField(
      [
        {
          points: [
            { x: 1, y: 1 },
            { x: 1, y: 1 },
          ],
          closed: false,
        },
      ],
      3,
    );
    expect(dot(1, 3)).toBeCloseTo(2, 12);
    expect(createDistanceField([{ points: [{ x: 0, y: 0 }], closed: false }], 1)(0, 0)).toBe(
      Infinity,
    );
  });
});
