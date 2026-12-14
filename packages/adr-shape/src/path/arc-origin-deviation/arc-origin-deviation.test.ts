import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { arcOriginDeviation } from "./arc-origin-deviation";

const K = (4 / 3) * Math.tan(Math.PI / 8) * 10;
const QUARTER = { p0: vec2(10, 0), p1: vec2(10, K), p2: vec2(K, 10), p3: vec2(0, 10) };
const ARC = { center: vec2(0, 0), radius: 10, startAngle: 0, sweepAngle: Math.PI / 2 };

describe("arcOriginDeviation", () => {
  it("est minime pour la cubique standard d'un quart de cercle", () => {
    expect(arcOriginDeviation(QUARTER, ARC)).toBeLessThan(0.003);
  });

  it("mesure le décalage des extrémités", () => {
    expect(arcOriginDeviation(QUARTER, { ...ARC, startAngle: 0.1 })).toBeGreaterThan(0.9);
  });

  it("accepte un balayage horaire", () => {
    const reversed = { p0: QUARTER.p3, p1: QUARTER.p2, p2: QUARTER.p1, p3: QUARTER.p0 };
    const clockwise = { ...ARC, startAngle: Math.PI / 2, sweepAngle: -Math.PI / 2 };
    expect(arcOriginDeviation(reversed, clockwise)).toBeLessThan(0.003);
  });

  it("mesure la distance à l'arc, et non au cercle entier, hors du secteur", () => {
    // Même extrémités, mais la courbe fait le tour par l'autre côté du cercle.
    const outside = { p0: vec2(10, 0), p1: vec2(10, -30), p2: vec2(-30, 10), p3: vec2(0, 10) };
    expect(arcOriginDeviation(outside, ARC)).toBeGreaterThan(5);
  });
});
