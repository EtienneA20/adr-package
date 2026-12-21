import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createRectanglePath } from "../../create";
import { reversePath, transformContour } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { contourArea } from "../../measure";
import type { IContour } from "../../path";
import { polygon, sequentialIds, square } from "../../test-utils";
import { rotationMatrix, translationMatrix } from "../../transform";
import { validateContour } from "../../validate";
import { vec2 } from "../../vector";
import { EBooleanOperation } from "../boolean-operation";
import { combineContours } from "./combine-contours";

const { UNION, SUBTRACT, INTERSECT } = EBooleanOperation;

/** Carré de 10 mm posé à l'origine. */
const SQUARE = createContour(square("a", vec2(0, 0), 10));

/**
 * Disque.
 *
 * @param x - Abscisse du centre.
 * @param y - Ordonnée du centre.
 * @param radius - Rayon.
 * @param prefix - Préfixe des identifiants.
 * @returns Le contour.
 */
function disk(x: number, y: number, radius: number, prefix = "d"): IContour {
  return createContour(
    createCirclePath(vec2(x, y), radius, { createId: sequentialIds(prefix), tolerance: 1e-5 }),
  );
}

/**
 * Combine deux formes avec des identifiants prévisibles, et vérifie que le résultat est valide.
 *
 * @param a - Première forme.
 * @param b - Seconde forme.
 * @param operation - Opération.
 * @returns Les contours et leur aire totale.
 */
function combine(
  a: IContour | readonly IContour[],
  b: IContour | readonly IContour[],
  operation: EBooleanOperation,
) {
  const contours = combineContours(a, b, operation, { createId: sequentialIds("n") });
  for (const contour of contours) expect(validateContour(contour)).toEqual([]);
  return { contours, area: contours.reduce((sum, contour) => sum + contourArea(contour), 0) };
}

describe("combineContours", () => {
  it("réunit, soustrait et croise deux carrés qui se chevauchent", () => {
    const other = createContour(square("b", vec2(5, 5), 10));
    const union = combine(SQUARE, other, UNION);
    expect(union.area).toBeCloseTo(175, 9);
    expect(union.contours[0]?.outer.anchors).toHaveLength(8);
    const difference = combine(SQUARE, other, SUBTRACT);
    expect(difference.area).toBeCloseTo(75, 9);
    expect(difference.contours[0]?.outer.anchors).toHaveLength(6);
    const common = combine(SQUARE, other, INTERSECT);
    expect(common.area).toBeCloseTo(25, 9);
    expect(common.contours[0]?.outer.anchors).toHaveLength(4);
  });

  it("garde les arcs exacts d'une encoche ronde", () => {
    const { contours, area } = combine(SQUARE, disk(5, 10, 2), SUBTRACT);
    expect(area).toBeCloseTo(100 - 2 * Math.PI, 4);
    const arcs = contours[0]?.outer.anchors.flatMap(({ arc }) => arc ?? []) ?? [];
    expect(arcs.reduce((sum, { sweepAngle }) => sum + sweepAngle, 0)).toBeCloseTo(-Math.PI, 6);
    expect(arcs.every(({ radius }) => radius === 2)).toBe(true);
  });

  it("perce un trou, le rebouche, et retire une forme qui couvre tout", () => {
    const drilled = combine(SQUARE, disk(5, 5, 2), SUBTRACT);
    expect(drilled.contours[0]?.holes).toHaveLength(1);
    expect(drilled.area).toBeCloseTo(100 - 4 * Math.PI, 3);
    const filled = combine(drilled.contours, disk(5, 5, 3, "e"), UNION);
    expect(filled.contours).toHaveLength(1);
    expect(filled.contours[0]?.holes).toEqual([]);
    expect(filled.area).toBeCloseTo(100, 9);
    expect(combine(SQUARE, disk(5, 5, 20), SUBTRACT).contours).toEqual([]);
  });

  it("garde deux formes disjointes, sans partie commune", () => {
    const far = createContour(square("a", vec2(20, 0), 4));
    const { contours } = combine(SQUARE, far, UNION);
    expect(contours.map(contourArea)).toEqual([100, 16]);
    const ids = contours.flatMap(({ outer }) => outer.anchors.map(({ id }) => id));
    expect(new Set(ids).size).toBe(8);
    expect(combine(SQUARE, far, INTERSECT).contours).toEqual([]);
    expect(combine(SQUARE, far, SUBTRACT).area).toBeCloseTo(100, 9);
  });

  it("coupe une plaque en deux et la ressoude", () => {
    const blade = createContour(createRectanglePath(vec2(4, -1), 2, 12));
    const halves = combine(SQUARE, blade, SUBTRACT);
    expect(halves.contours.map(contourArea)).toEqual([
      expect.closeTo(40, 9),
      expect.closeTo(40, 9),
    ]);
    const bridge = createContour(createRectanglePath(vec2(4, 0), 2, 10));
    const { contours, area } = combine(halves.contours, bridge, UNION);
    expect(area).toBeCloseTo(100, 9);
    // Les jonctions au milieu des bords droits disparaissent.
    expect(contours[0]?.outer.anchors).toHaveLength(4);
  });

  it("reconnaît les bords superposés", () => {
    const right = createContour(square("b", vec2(10, 0), 10));
    const union = combine(SQUARE, right, UNION);
    expect(union.contours).toHaveLength(1);
    expect(union.contours[0]?.outer.anchors).toHaveLength(4);
    expect(combine(SQUARE, right, SUBTRACT).area).toBeCloseTo(100, 9);
    expect(combine(SQUARE, right, INTERSECT).contours).toEqual([]);
    const corner = createContour(square("b", vec2(0, 0), 4));
    expect(combine(SQUARE, corner, SUBTRACT).area).toBeCloseTo(84, 9);
    expect(combine(SQUARE, corner, UNION).area).toBeCloseTo(100, 9);
  });

  it("reconnaît deux cercles identiques aux ancres différentes", () => {
    const turned = transformContour(disk(0, 0, 8, "e"), rotationMatrix(0.3));
    expect(combine(disk(0, 0, 8), turned, UNION).area).toBeCloseTo(64 * Math.PI, 2);
    expect(combine(disk(0, 0, 8), turned, INTERSECT).area).toBeCloseTo(64 * Math.PI, 2);
    expect(combine(disk(0, 0, 8), turned, SUBTRACT).contours).toEqual([]);
  });

  it("sépare deux régions qui se touchent par un sommet", () => {
    const diagonal = createContour(square("b", vec2(10, 10), 10));
    const { contours } = combine(SQUARE, diagonal, UNION);
    expect(contours.map(contourArea)).toEqual([100, 100]);
  });

  it("accepte un sommet posé sur un côté et un cercle tangent", () => {
    const wedge = createContour(polygon("b", [vec2(5, 10), vec2(7, 14), vec2(3, 14)]));
    expect(combine(SQUARE, wedge, UNION).area).toBeCloseTo(108, 9);
    expect(combine(SQUARE, disk(5, 13, 3), SUBTRACT).area).toBeCloseTo(100, 4);
  });

  it("remet les tracés dans le bon sens et répartit les trous", () => {
    const backwards = createContour(reversePath(SQUARE.outer), [square("h", vec2(1, 1), 2)]);
    const island = createContour(square("b", vec2(20, 0), 10), [square("i", vec2(22, 2), 2, true)]);
    const { contours, area } = combine(backwards, island, UNION);
    expect(contours.map(({ holes }) => holes.length)).toEqual([1, 1]);
    expect(area).toBeCloseTo(192, 9);
  });

  it("vérifie les identités d'aires de formes quelconques", async () => {
    const shape = fc.record({
      x: fc.double({ min: -12, max: 12, noNaN: true }),
      y: fc.double({ min: -12, max: 12, noNaN: true }),
      angle: fc.double({ min: 0, max: 3, noNaN: true }),
      round: fc.boolean(),
    });
    await fc.assert(
      fc.property(shape, ({ x, y, angle, round }) => {
        const plate = createContour(createRectanglePath(vec2(-10, -6), 20, 12), [
          reversePath(createCirclePath(vec2(3, 0), 2.5)),
        ]);
        const base = round
          ? createContour(createCirclePath(vec2(0, 0), 5))
          : createContour(createRectanglePath(vec2(-7, -2), 14, 4));
        const tool = transformContour(
          transformContour(base, rotationMatrix(angle)),
          translationMatrix(x, y),
        );
        const [a, b] = [contourArea(plate), contourArea(tool)];
        const common = combine(plate, tool, INTERSECT).area;
        expect(combine(plate, tool, UNION).area).toBeCloseTo(a + b - common, 2);
        expect(combine(plate, tool, SUBTRACT).area).toBeCloseTo(a - common, 2);
        expect(combine(tool, plate, SUBTRACT).area).toBeCloseTo(b - common, 2);
      }),
      { numRuns: 60 },
    );
  });

  it("refuse un tracé ouvert", () => {
    const open = { outer: { ...SQUARE.outer, closed: false }, holes: [] };
    expect(() => combineContours(open, SQUARE, UNION)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
