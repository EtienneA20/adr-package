import { describe, expect, it } from "vitest";

import { EAxis } from "../../edit";
import { mirrorMatrix, translationMatrix } from "../../transform";
import { vec2 } from "../../vector";
import {
  linearGeometry,
  measureDirection,
  readableAngle,
  transformGeometry,
} from "./linear-geometry";

describe("readableAngle", () => {
  it("ramène l'angle dans ]-π/2, π/2]", () => {
    expect(readableAngle(0.3)).toBe(0.3);
    expect(readableAngle(Math.PI)).toBe(0);
    expect(readableAngle(-Math.PI / 2)).toBeCloseTo(Math.PI / 2, 12);
    expect(readableAngle(Math.PI / 2)).toBe(Math.PI / 2);
  });
});

describe("measureDirection", () => {
  it("suit l'axe orienté de from vers to, ou la droite from → to", () => {
    expect(measureDirection(vec2(5, 0), vec2(0, 9), EAxis.X)).toEqual(vec2(-1, 0));
    expect(measureDirection(vec2(0, 0), vec2(1, 9), EAxis.X)).toEqual(vec2(1, 0));
    expect(measureDirection(vec2(0, 5), vec2(9, 0), EAxis.Y)).toEqual(vec2(0, -1));
    expect(measureDirection(vec2(0, 0), vec2(9, 1), EAxis.Y)).toEqual(vec2(0, 1));
    expect(measureDirection(vec2(0, 0), vec2(0, 4))).toEqual(vec2(0, 1));
  });

  it("prend l'axe X pour deux points confondus", () => {
    expect(measureDirection(vec2(2, 2), vec2(2, 2))).toEqual(vec2(1, 0));
  });
});

describe("linearGeometry", () => {
  it("décale la ligne de cote à gauche pour un décalage positif, au-delà du point le plus haut", () => {
    const geometry = linearGeometry(vec2(0, 0), vec2(10, 4), 3, EAxis.X);
    expect(geometry.line).toEqual([vec2(0, 7), vec2(10, 7)]);
    expect(geometry.extensionLines).toEqual([
      [vec2(0, 0), vec2(0, 7)],
      [vec2(10, 4), vec2(10, 7)],
    ]);
    const [start, end] = geometry.arrows;
    expect(start?.tip).toEqual(vec2(0, 7));
    expect(start?.direction.x).toBe(-1);
    expect(end).toEqual({ tip: vec2(10, 7), direction: vec2(1, 0) });
    expect(geometry.textPosition).toEqual(vec2(5, 7));
    expect(geometry.textAngle).toBe(0);
  });

  it("décale à droite pour un décalage négatif, au-delà du point le plus bas", () => {
    const geometry = linearGeometry(vec2(0, 0), vec2(10, 4), -2, EAxis.X);
    expect(geometry.line).toEqual([vec2(0, -2), vec2(10, -2)]);
  });

  it("garde le texte lisible pour une cote tracée de droite à gauche", () => {
    const geometry = linearGeometry(vec2(10, 0), vec2(0, 0), 1);
    expect(geometry.line[0].x).toBeCloseTo(10, 12);
    expect(geometry.line[0].y).toBeCloseTo(-1, 12);
    expect(geometry.textAngle).toBeCloseTo(0, 12);
  });
});

describe("transformGeometry", () => {
  it("transforme points et directions et garde un texte lisible après un miroir", () => {
    const local = linearGeometry(vec2(0, 0), vec2(10, 0), 2);
    const mirrored = transformGeometry(
      local,
      mirrorMatrix({ point: vec2(0, 0), direction: vec2(0, 1) }),
    );
    expect(mirrored.line[1].x).toBeCloseTo(-10, 12);
    expect(mirrored.arrows[1]?.direction.x).toBeCloseTo(-1, 12);
    expect(mirrored.textAngle).toBeCloseTo(0, 12);
    const moved = transformGeometry(local, translationMatrix(5, 1));
    expect(moved.textPosition).toEqual(vec2(10, 3));
    expect(moved.extensionLines[0]).toEqual([vec2(5, 1), vec2(5, 3)]);
  });
});
