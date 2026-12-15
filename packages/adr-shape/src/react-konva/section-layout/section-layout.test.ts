import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { sectionLayout, sectionThickness, thicknessAt } from "./section-layout";

/** Coupe d'une plaque de 40 × 4 mm aux bords amincis à 1 mm (trapèze). */
const TAPER = [
  vec2(0, -0.5),
  vec2(5, -2),
  vec2(35, -2),
  vec2(40, -0.5),
  vec2(40, 0.5),
  vec2(35, 2),
  vec2(5, 2),
  vec2(0, 0.5),
];

describe("sectionLayout", () => {
  it("cadre la coupe au centre, à la même échelle sur les deux axes", () => {
    const { scale, toScreen } = sectionLayout([TAPER], 500, 100, vec2(50, 10));
    expect(scale).toBe(10);
    expect(toScreen(vec2(0, 2))).toEqual({ x: 50, y: 30 });
    expect(toScreen(vec2(40, -2))).toEqual({ x: 450, y: 70 });
  });

  it("reste fini pour une coupe sans épaisseur ni largeur", () => {
    const { scale } = sectionLayout([[vec2(1, 1)]], 10, 10, vec2(20, 20));
    expect(Number.isFinite(scale)).toBe(true);
  });
});

describe("thicknessAt", () => {
  it("mesure l'écart entre les traversées extrêmes, extrémités comprises", () => {
    expect(thicknessAt(TAPER, 0)).toEqual({ x: 0, bottom: -0.5, top: 0.5 });
    expect(thicknessAt(TAPER, 20)).toEqual({ x: 20, bottom: -2, top: 2 });
    expect(thicknessAt(TAPER, 41)).toBeUndefined();
  });
});

describe("sectionThickness", () => {
  it("donne l'épaisseur au premier bord et la plus grande", () => {
    const later = TAPER.map(({ x, y }) => vec2(x + 50, y * 2));
    const { edge, max } = sectionThickness([later, TAPER]);
    expect(edge).toEqual({ x: 0, bottom: -0.5, top: 0.5 });
    expect(max?.top).toBe(4);
  });

  it("échantillonne les polygones très détaillés", () => {
    const dense = Array.from({ length: 1000 }, (_, index) => {
      const angle = (2 * Math.PI * index) / 1000;
      return vec2(10 * Math.cos(angle), Math.sin(angle));
    });
    expect(sectionThickness([dense]).max?.top).toBeGreaterThan(0.99);
  });
});
