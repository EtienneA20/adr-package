import { describe, expect, it } from "vitest";

import { type Dimension, EDimensionDrive, EDimensionKind } from "../../document";
import { EAxis } from "../../edit";
import { dimensionDocument } from "../../test-utils";
import { type IVec2, vec2, vec2Distance } from "../../vector";
import { findDimension } from "../find-dimension";
import { dimensionGeometry } from "./dimension-geometry";

const document = dimensionDocument();
const base = { id: "t", drive: EDimensionDrive.NONE };

/**
 * Vérifie qu'un point est proche d'un autre.
 *
 * @param actual - Point obtenu.
 * @param expected - Point attendu.
 */
function expectNear(actual: IVec2 | undefined, expected: IVec2): void {
  expect(vec2Distance(actual ?? vec2(NaN, NaN), expected)).toBeLessThan(1e-9);
}

/**
 * Géométrie d'une cote du document de test.
 *
 * @param id - Identifiant de la cote.
 * @returns La géométrie.
 */
function geometryOf(id: string) {
  return dimensionGeometry(document, findDimension(document, id));
}

describe("dimensionGeometry", () => {
  it("place la ligne d'une distance du côté du décalage, avec ses lignes d'attache", () => {
    const geometry = geometryOf("longueur");
    expect(geometry.value).toBeCloseTo(10, 12);
    expect(geometry.line).toEqual([vec2(20, -5), vec2(30, -5)]);
    expect(geometry.extensionLines).toEqual([
      [vec2(20, 0), vec2(20, -5)],
      [vec2(30, 0), vec2(30, -5)],
    ]);
    expectNear(geometry.arrows[0]?.direction, vec2(-1, 0));
    expectNear(geometry.arrows[1]?.direction, vec2(1, 0));
    expect(geometry.textPosition).toEqual(vec2(25, -5));
    expect(geometry.textAngle).toBe(0);
    expect(geometry.center).toBeUndefined();
  });

  it("projette une distance sur son axe, au-delà du point le plus éloigné", () => {
    const geometry = geometryOf("écart");
    expect(geometry.line).toEqual([vec2(20, 8), vec2(35, 8)]);
  });

  it("place une largeur au-dessus et une hauteur à droite selon le signe du décalage", () => {
    const width = geometryOf("largeur");
    expect(width.line).toEqual([vec2(20, 14), vec2(30, 14)]);
    const height: Dimension = {
      ...base,
      kind: EDimensionKind.EXTENT,
      partId: "a",
      axis: EAxis.Y,
      offset: -2,
    };
    const geometry = dimensionGeometry(document, height);
    expectNear(geometry.line[0], vec2(32, 0));
    expectNear(geometry.line[1], vec2(32, 10));
    expect(geometry.textAngle).toBeCloseTo(Math.PI / 2, 12);
    const left = dimensionGeometry(document, { ...height, offset: 1 });
    expectNear(left.line[0], vec2(19, 0));
    const below = dimensionGeometry(document, { ...height, axis: EAxis.X, offset: -1 });
    expectNear(below.line[0], vec2(20, -1));
  });

  it("place la longueur d'une plage parallèlement à sa corde", () => {
    const geometry = geometryOf("bord");
    expect(geometry.value).toBeCloseTo(23.4375, 6);
    // Corde de (21,5625 ; 0) à (25 ; 10), décalée de 2 mm à gauche.
    const chord = vec2(3.4375, 10);
    const length = Math.hypot(chord.x, chord.y);
    const normal = vec2((-chord.y / length) * 2, (chord.x / length) * 2);
    expectNear(geometry.line[0], vec2(21.5625 + normal.x, normal.y));
    expectNear(geometry.line[1], vec2(25 + normal.x, 10 + normal.y));
  });

  it("trace un rayon du centre vers le point, prolongé du décalage", () => {
    const geometry = geometryOf("rayon");
    expect(geometry.value).toBe(5);
    expectNear(geometry.center, vec2(100, 0));
    expectNear(geometry.line[0], vec2(100, 0));
    expect(vec2Distance(geometry.line[0], geometry.line[1])).toBeCloseTo(7, 12);
    const [arrow] = geometry.arrows;
    expect(vec2Distance(arrow?.tip ?? vec2(0, 0), vec2(100, 0))).toBeCloseTo(5, 12);
    expect(geometry.extensionLines).toEqual([]);
  });

  it("trace un rayon infini le long de la normale sur une portion droite", () => {
    const straight: Dimension = {
      ...base,
      kind: EDimensionKind.RADIUS,
      at: { partId: "a", namedPoint: "milieu" },
      offset: 2,
    };
    const geometry = dimensionGeometry(document, straight);
    expect(geometry.value).toBe(Infinity);
    expect(geometry.center).toBeUndefined();
    expectNear(geometry.line[0], vec2(28, 5));
    expectNear(geometry.line[1], vec2(30, 5));
    expectNear(geometry.arrows[0]?.direction, vec2(1, 0));
  });
});
