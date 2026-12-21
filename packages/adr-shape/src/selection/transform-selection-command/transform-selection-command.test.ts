import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import { createCirclePath, createContour } from "../../create";
import {
  createDocument,
  createPart,
  findPart,
  freePlacement,
  type IShapeDocument,
  partWorldContour,
} from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { contourArea, pathBounds } from "../../measure";
import { dimensionDocument, sequentialIds, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";
import { type ISelectionTransform, transformSelectionCommand } from "./transform-selection-command";

const DOCUMENT = createDocument({
  parts: [
    createPart(createContour(square("a", vec2(0, 0), 10), [square("h", vec2(1, 2), 3, true)]), {
      id: "a",
      placement: freePlacement(vec2(20, 0), Math.PI / 6),
    }),
    createPart(createContour(createCirclePath(vec2(0, 0), 5, { createId: sequentialIds("c") })), {
      id: "c",
      placement: freePlacement(vec2(60, 10), 0, true),
    }),
  ],
});

const PARTS: Selection = ["a", "c"].map((partId) => ({ kind: ESelectionKind.PART, partId }));

/**
 * Transforme une sélection.
 *
 * @param selection - Sélection.
 * @param transform - Transformation.
 * @param document - Document.
 * @returns Le document modifié.
 */
function transformed(
  selection: Selection,
  transform: ISelectionTransform,
  document: IShapeDocument = DOCUMENT,
): IShapeDocument {
  const command = transformSelectionCommand(document, selection, transform);
  return applyCommand(document, command!).document;
}

/**
 * Positions des ancres d'une pièce dans le document.
 *
 * @param document - Document.
 * @param partId - Pièce.
 * @returns Les positions, par identifiant d'ancre.
 */
function positions(document: IShapeDocument, partId: string) {
  const { outer, holes } = partWorldContour(document, partId);
  return new Map(
    [outer, ...holes].flatMap(({ anchors }) => anchors.map(({ id, position }) => [id, position])),
  );
}

describe("transformSelectionCommand", () => {
  it.each([
    ["rotation", { rotation: 0.7, center: vec2(3, 4) }],
    ["miroir horizontal", { mirror: EAxis.X, center: vec2(3, 4) }],
    ["miroir vertical", { mirror: EAxis.Y, center: vec2(3, 4) }],
    ["échelle", { scale: 2.5, center: vec2(3, 4) }],
    ["tout à la fois", { mirror: EAxis.X, scale: 0.5, rotation: -2, center: vec2(3, 4) }],
  ] as const)("transforme chaque point des pièces : %s", (_name, transform) => {
    const next = transformed(PARTS, transform);
    const { rotation = 0, scale = 1, mirror } = transform as ISelectionTransform;
    for (const { id } of DOCUMENT.parts) {
      const before = positions(DOCUMENT, id);
      for (const [anchorId, { x, y }] of positions(next, id)) {
        const from = before.get(anchorId)!;
        const dx = (from.x - 3) * scale * (mirror === EAxis.X ? -1 : 1);
        const dy = (from.y - 4) * scale * (mirror === EAxis.Y ? -1 : 1);
        expect(x).toBeCloseTo(3 + dx * Math.cos(rotation) - dy * Math.sin(rotation), 9);
        expect(y).toBeCloseTo(4 + dx * Math.sin(rotation) + dy * Math.cos(rotation), 9);
      }
    }
  });

  it("tourne autour du centre de la sélection et garde les arcs à l'échelle", () => {
    const before = pathBounds(partWorldContour(DOCUMENT, "c").outer);
    const next = transformed([PARTS[1]!], { scale: 2 });
    const after = pathBounds(partWorldContour(next, "c").outer);
    expect(after.minX + after.maxX).toBeCloseTo(before.minX + before.maxX, 9);
    expect(findPart(next, "c").contour.outer.anchors[0]?.arc?.radius).toBe(10);
    expect(contourArea(findPart(next, "a").contour)).toBe(91);
  });

  it("transforme des ancres, dans le repère de leur pièce", () => {
    const selection = ["a0", "a1"].map((anchorId) => ({
      kind: ESelectionKind.ANCHOR,
      partId: "a",
      anchorId,
    }));
    const { contour } = findPart(transformed(selection, { scale: 2 }), "a");
    const points = contour.outer.anchors.map(({ position }) => position);
    expect(points[0]?.x).toBeCloseTo(-5, 9);
    expect(points[1]?.x).toBeCloseTo(15, 9);
    expect(points.slice(2)).toEqual([vec2(10, 10), vec2(0, 10)]);
  });

  it("ne garde l'arc que des segments transformés en entier", () => {
    const selection = ["c0", "c1"].map((anchorId) => ({
      kind: ESelectionKind.ANCHOR,
      partId: "c",
      anchorId,
    }));
    const last = findPart(DOCUMENT, "c").contour.outer.anchors.at(-1)!;
    const locked = applyCommand(DOCUMENT, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "c",
      anchorId: last.id,
      locked: true,
    }).document;
    const next = transformed(selection, { rotation: 0.1 }, locked);
    const { anchors } = findPart(next, "c").contour.outer;
    expect(anchors.at(-1)).toMatchObject({ id: last.id, locked: true });
    const withArc = anchors.filter(({ arc }) => arc).map(({ id }) => id);
    expect(withArc).toEqual(["c0", ...anchors.slice(2, -1).map(({ id }) => id)]);
  });

  it("laisse en place une pièce ancrée et ignore une sélection vide", () => {
    const document = dimensionDocument();
    const anchored: Selection = [{ kind: ESelectionKind.PART, partId: "b" }];
    expect(transformSelectionCommand(document, anchored, { rotation: 1 })).toBeUndefined();
    expect(transformSelectionCommand(document, [], { rotation: 1 })).toBeUndefined();
  });

  it.each([{ scale: 0 }, { scale: Number.NaN }, { rotation: Infinity }])(
    "refuse %o",
    (transform) => {
      expect(() => transformSelectionCommand(DOCUMENT, PARTS, transform)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    },
  );
});
