import { describe, expect, it } from "vitest";

import { polygonArea } from "../../polygon";
import { vec2, vec2Distance } from "../../vector";
import { EOffsetJoin } from "../offset-join";
import { rawOffset, type IRawOffsetOptions } from "./raw-offset";

/** Carré de côté 10, trigonométrique : la normale à droite pointe vers l'extérieur. */
const square = [vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)];

const options = (overrides: Partial<IRawOffsetOptions> = {}): IRawOffsetOptions => ({
  distance: 1,
  join: EOffsetJoin.ROUND,
  miterLimit: 4,
  tolerance: 0.01,
  ...overrides,
});

describe("rawOffset", () => {
  it("arrondit les coins saillants : chaque point de l'arc est à la distance du sommet", () => {
    const raw = rawOffset(square, options());
    const arc = raw.filter((point) => point.x < 0 && point.y < 0);
    expect(arc.length).toBeGreaterThan(0);
    for (const point of arc) expect(vec2Distance(point, vec2(0, 0))).toBeCloseTo(1, 12);
    // Les cordes perdent au plus tolérance × périmètre du cercle.
    expect(polygonArea(raw)).toBeLessThan(140 + Math.PI);
    expect(polygonArea(raw)).toBeGreaterThan(140 + Math.PI - 0.01 * 2 * Math.PI);
  });

  it("se contente de relier les extrémités quand la tolérance dépasse le rayon", () => {
    expect(rawOffset(square, options({ tolerance: 2 }))).toHaveLength(8);
  });

  it("prolonge les côtés en onglet, ou biseaute", () => {
    const miter = rawOffset(square, options({ join: EOffsetJoin.MITER }));
    expect(miter).toContainEqual(vec2(-1, -1));
    expect(miter).toHaveLength(12);
    expect(rawOffset(square, options({ join: EOffsetJoin.BEVEL }))).toHaveLength(8);
    expect(rawOffset(square, options({ join: EOffsetJoin.MITER, miterLimit: 1.2 }))).toHaveLength(
      8,
    );
  });

  it("ignore les sommets alignés", () => {
    const withMiddle = [vec2(0, 0), vec2(5, 0), ...square.slice(1)];
    expect(rawOffset(withMiddle, options({ join: EOffsetJoin.BEVEL }))).toHaveLength(9);
  });

  it("relie un coin rentrant par l'intersection des côtés décalés, ou par le sommet", () => {
    const inner = rawOffset(square, options({ distance: -1 }));
    expect(inner).toEqual([vec2(1, 1), vec2(9, 1), vec2(9, 9), vec2(1, 9)]);
    const collapsed = rawOffset(square, options({ distance: -6 }));
    expect(collapsed).toHaveLength(12);
    expect(collapsed).toContainEqual(vec2(0, 0));
  });

  it("contourne les extrémités d'un aller-retour par un demi-cercle", () => {
    const segment = [vec2(0, 0), vec2(10, 0)];
    for (const distance of [1, -1]) {
      const raw = rawOffset(segment, options({ distance }));
      const area = Math.abs(polygonArea(raw));
      expect(area).toBeLessThan(20 + Math.PI);
      expect(area).toBeGreaterThan(20 + Math.PI - 0.01 * 2 * Math.PI);
    }
  });
});
