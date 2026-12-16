import { describe, expect, it } from "vitest";

import { createRectanglePath } from "../../create";
import { polygonArea } from "../../polygon";
import { vec2 } from "../../vector";
import { ESectionInterpolation, createLoft } from "../../volume";
import { interpolateSection, prepareLoftSections, type ILoftSections } from "./loft-sections";

const AXIS = { from: vec2(0, 0), to: vec2(100, 0) };

/**
 * Section rectangulaire centrée en largeur, posée sur z = 0.
 *
 * @param height - Hauteur (mm).
 * @returns Le tracé.
 */
function box(height: number) {
  return createRectanglePath(vec2(-5, 0), 10, height);
}

/**
 * Prépare des sections qui doivent l'être.
 *
 * @param heights - Hauteur de chaque section, réparties régulièrement sur l'axe.
 * @param count - Points par section.
 * @returns Les sections préparées.
 */
function prepared(heights: readonly number[], count: number): ILoftSections {
  const sections = heights.map((height, index) => ({
    position: index / (heights.length - 1),
    path: box(height),
  }));
  const result = prepareLoftSections(createLoft(AXIS, sections), count, 0.1);
  if (typeof result === "number") throw new Error("section plate inattendue");
  return result;
}

describe("prepareLoftSections", () => {
  it("rééchantillonne chaque section depuis son point le plus haut, x ramené à [0, 1]", () => {
    const { positions, points } = prepared([8, 18], 36);
    expect(positions).toEqual([0, 1]);
    const first = points[0] ?? [];
    expect(first).toHaveLength(36);
    expect(first[0]).toEqual({ x: 0, y: 8 });
    expect(first[8]).toEqual({ x: 0, y: 0 });
    expect(first[18]).toEqual({ x: 1, y: 0 });
    expect(first.every(({ x }) => x >= 0 && x <= 1)).toBe(true);
    expect(polygonArea(first)).toBeGreaterThan(0);
  });

  it("remet dans le sens trigonométrique une section tracée en sens horaire", () => {
    const clockwise = createRectanglePath(vec2(-5, 0), 10, 8);
    const reversed = { ...clockwise, anchors: [...clockwise.anchors].reverse() };
    const loft = createLoft(AXIS, [
      { position: 0, path: reversed },
      { position: 1, path: box(8) },
    ]);
    const result = prepareLoftSections(loft, 36, 0.1);
    expect(typeof result).not.toBe("number");
    if (typeof result === "number") return;
    expect(result.points[0]).toEqual(result.points[1]);
  });

  it("renvoie l'index de la première section plate", () => {
    const flat = createRectanglePath(vec2(-5, 0), 10, 8);
    const squashed = {
      ...flat,
      anchors: flat.anchors.map((anchor) => ({ ...anchor, position: vec2(anchor.position.x, 0) })),
    };
    const loft = createLoft(AXIS, [
      { position: 0, path: box(8) },
      { position: 1, path: squashed },
    ]);
    expect(prepareLoftSections(loft, 36, 0.1)).toBe(1);
  });
});

describe("interpolateSection", () => {
  it("interpole linéairement les points homologues", () => {
    const sections = prepared([8, 18], 36);
    const middle = interpolateSection(sections, 0.5, ESectionInterpolation.LINEAR);
    expect(middle[0]).toEqual({ x: 0, y: 13 });
    const end = interpolateSection(sections, 1, ESectionInterpolation.LINEAR);
    end.forEach((point, index) => {
      expect(point.x).toBeCloseTo(sections.points[1]?.[index]?.x ?? Number.NaN, 12);
      expect(point.y).toBeCloseTo(sections.points[1]?.[index]?.y ?? Number.NaN, 12);
    });
  });

  it("passe par chaque section en lissant entre elles", () => {
    const sections = prepared([20, 40, 20], 36);
    const through = interpolateSection(sections, 0.5, ESectionInterpolation.SMOOTH);
    expect(through[0]?.y).toBeCloseTo(40, 9);
    const smooth = interpolateSection(sections, 0.25, ESectionInterpolation.SMOOTH);
    const linear = interpolateSection(sections, 0.25, ESectionInterpolation.LINEAR);
    expect(linear[0]?.y).toBeCloseTo(30, 9);
    expect(smooth[0]?.y).toBeCloseTo(32.5, 9);
  });
});
