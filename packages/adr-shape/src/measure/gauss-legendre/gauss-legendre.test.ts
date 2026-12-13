import { describe, expect, it } from "vitest";

import { gaussLegendre } from "./gauss-legendre";

describe("gaussLegendre", () => {
  it("intègre exactement un polynôme de degré 15", () => {
    expect(gaussLegendre((t) => 16 * t ** 15, 0, 1)).toBeCloseTo(1, 12);
    expect(gaussLegendre((t) => 3 * t * t, -1, 2)).toBeCloseTo(9, 12);
  });

  it("approche une intégrande régulière non polynomiale", () => {
    expect(gaussLegendre(Math.sin, 0, Math.PI)).toBeCloseTo(2, 10);
  });
});
