import { describe, expect, it } from "vitest";

import { gaussLegendre, gaussLegendreNodes } from "./gauss-legendre";

describe("gaussLegendre", () => {
  it("intègre exactement un polynôme de degré 15", () => {
    expect(gaussLegendre((t) => 16 * t ** 15, 0, 1)).toBeCloseTo(1, 12);
    expect(gaussLegendre((t) => 3 * t * t, -1, 2)).toBeCloseTo(9, 12);
  });

  it("approche une intégrande régulière non polynomiale", () => {
    expect(gaussLegendre(Math.sin, 0, Math.PI)).toBeCloseTo(2, 10);
  });
});

describe("gaussLegendreNodes", () => {
  it("donne huit nœuds dans l'intervalle, dont les poids somment à sa longueur", () => {
    const nodes = gaussLegendreNodes(-1, 2);
    expect(nodes).toHaveLength(8);
    expect(nodes.every(({ t }) => t > -1 && t < 2)).toBe(true);
    expect(nodes.reduce((sum, { weight }) => sum + weight, 0)).toBeCloseTo(3, 14);
  });

  it("intègre comme gaussLegendre", () => {
    const f = (t: number): number => 16 * t ** 15 + Math.cos(t);
    const sum = gaussLegendreNodes(0, 1).reduce((total, { t, weight }) => total + weight * f(t), 0);
    expect(sum).toBeCloseTo(gaussLegendre(f, 0, 1), 14);
  });
});
