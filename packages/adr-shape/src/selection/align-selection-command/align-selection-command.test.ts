import { describe, expect, it } from "vitest";

import { applyCommand, type ShapeCommand } from "../../command";
import { createContour } from "../../create";
import {
  createDocument,
  createPart,
  findPart,
  freePlacement,
  type IShapeDocument,
  partWorldContour,
} from "../../document";
import { pathBounds } from "../../measure";
import { dimensionDocument, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import type { SelectionItem } from "../selection-model";
import { alignSelectionCommand, EAlignment } from "./align-selection-command";

/** Trois carrés de 10, 4 et 6 mm. */
const DOCUMENT = createDocument({
  parts: [
    createPart(createContour(square("a", vec2(0, 0), 10)), { id: "a" }),
    createPart(createContour(square("b", vec2(0, 0), 4)), {
      id: "b",
      placement: freePlacement(vec2(20, 30), Math.PI / 2),
    }),
    createPart(createContour(square("c", vec2(0, 0), 6)), {
      id: "c",
      placement: freePlacement(vec2(40, -5)),
    }),
  ],
});

const part = (partId: string): SelectionItem => ({ kind: ESelectionKind.PART, partId });
const anchor = (partId: string, anchorId: string): SelectionItem => ({
  kind: ESelectionKind.ANCHOR,
  partId,
  anchorId,
});

/**
 * Applique une commande attendue.
 *
 * @param document - Document.
 * @param command - Commande.
 * @returns Le document modifié.
 */
function apply(document: IShapeDocument, command: ShapeCommand | undefined): IShapeDocument {
  expect(command).toBeDefined();
  return applyCommand(document, command!).document;
}

describe("alignSelectionCommand", () => {
  it.each([
    [EAlignment.LEFT, "minX", 0],
    [EAlignment.RIGHT, "maxX", 46],
    [EAlignment.TOP, "maxY", 34],
    [EAlignment.BOTTOM, "minY", -5],
  ] as const)("aligne les bords des pièces : %s", (alignment, side, expected) => {
    const selection = [part("a"), part("b"), part("c")];
    const next = apply(DOCUMENT, alignSelectionCommand(DOCUMENT, selection, alignment));
    for (const { id } of next.parts)
      expect(pathBounds(partWorldContour(next, id).outer)[side]).toBeCloseTo(expected, 9);
  });

  it("aligne les milieux", () => {
    const selection = [part("a"), part("b"), part("c")];
    const middles = (alignment: EAlignment) => {
      const next = apply(DOCUMENT, alignSelectionCommand(DOCUMENT, selection, alignment));
      return next.parts.map(({ id }) => {
        const { minX, maxX, minY, maxY } = pathBounds(partWorldContour(next, id).outer);
        return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
      });
    };
    for (const { x } of middles(EAlignment.CENTER_X)) expect(x).toBeCloseTo(23, 9);
    for (const { y } of middles(EAlignment.CENTER_Y)) expect(y).toBeCloseTo(14.5, 9);
  });

  it("aligne des ancres, sans bouger une ancre verrouillée", () => {
    const locked: IShapeDocument = {
      ...DOCUMENT,
      parts: DOCUMENT.parts.map((each) => ({
        ...each,
        contour: {
          ...each.contour,
          outer: {
            ...each.contour.outer,
            anchors: each.contour.outer.anchors.map((point) =>
              point.id === "a1" ? { ...point, locked: true } : point,
            ),
          },
        },
      })),
    };
    const selection = [...["a0", "a1", "a2", "zz"].map((id) => anchor("a", id)), anchor("z", "a0")];
    const next = apply(locked, alignSelectionCommand(locked, selection, EAlignment.TOP));
    const heights = findPart(next, "a").contour.outer.anchors.map(({ position }) => position.y);
    expect(heights).toEqual([10, 0, 10, 10]);
  });

  it("ne bouge pas une pièce ancrée, qui sert de repère", () => {
    const document = dimensionDocument();
    const command = alignSelectionCommand(document, [part("b"), part("c")], EAlignment.LEFT);
    const next = apply(document, command);
    expect(findPart(next, "b")).toEqual(findPart(document, "b"));
    expect(pathBounds(partWorldContour(next, "c").outer).minX).toBeCloseTo(30, 9);
  });

  it("ne renvoie rien pour un seul élément ou des éléments déjà alignés", () => {
    expect(alignSelectionCommand(DOCUMENT, [part("a")], EAlignment.LEFT)).toBeUndefined();
    const same = [anchor("a", "a0"), anchor("a", "a1")];
    expect(alignSelectionCommand(DOCUMENT, same, EAlignment.TOP)).toBeUndefined();
  });
});
