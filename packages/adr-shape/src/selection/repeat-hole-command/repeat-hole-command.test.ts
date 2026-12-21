import { describe, expect, it } from "vitest";

import { applyCommand } from "../../command";
import { createCirclePath, createContour, createRectanglePath } from "../../create";
import { createDocument, createPart, findPart, validateDocument } from "../../document";
import { reversePath } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { pathBounds } from "../../measure";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { EHoleRepeatKind, type HoleRepeat, repeatHoleCommand } from "./repeat-hole-command";

const PLATE = createDocument({
  parts: [
    createPart(
      createContour(createRectanglePath(vec2(0, 0), 100, 60, { createId: sequentialIds("r") }), [
        reversePath(createCirclePath(vec2(10, 10), 3, { createId: sequentialIds("h") })),
      ]),
      { id: "a" },
    ),
  ],
});

/**
 * Centres des trous après la répétition.
 *
 * @param repeat - Disposition.
 * @returns Les centres, arrondis au micromètre.
 */
function centers(repeat: HoleRepeat): [number, number][] {
  const hole = { partId: "a", anchorId: "h2" };
  const command = repeatHoleCommand(PLATE, hole, repeat, { createId: sequentialIds("n") });
  const next = applyCommand(PLATE, command).document;
  expect(validateDocument(next).filter(({ severity }) => severity === "error")).toEqual([]);
  return findPart(next, "a").contour.holes.map((path) => {
    const { minX, maxX, minY, maxY } = pathBounds(path);
    return [Math.round((minX + maxX) * 500) / 1000, Math.round((minY + maxY) * 500) / 1000];
  });
}

describe("repeatHoleCommand", () => {
  it("répète un trou en lignes et colonnes", () => {
    const grid = { kind: EHoleRepeatKind.GRID, columns: 3, rows: 2, stepX: 20, stepY: 15 } as const;
    expect(centers(grid)).toEqual([
      [10, 10],
      [30, 10],
      [50, 10],
      [10, 25],
      [30, 25],
      [50, 25],
    ]);
  });

  it("répartit un trou sur un cercle", () => {
    const circle = { kind: EHoleRepeatKind.CIRCLE, count: 4, center: vec2(30, 30) } as const;
    expect(centers(circle)).toEqual([
      [10, 10],
      [50, 10],
      [50, 50],
      [10, 50],
    ]);
  });

  it.each<HoleRepeat>([
    { kind: EHoleRepeatKind.GRID, columns: 1, rows: 1, stepX: 20, stepY: 15 },
    { kind: EHoleRepeatKind.GRID, columns: 2.5, rows: 1, stepX: 20, stepY: 15 },
    { kind: EHoleRepeatKind.GRID, columns: 2, rows: 0, stepX: 20, stepY: 15 },
    { kind: EHoleRepeatKind.GRID, columns: 200, rows: 200, stepX: 20, stepY: 15 },
    { kind: EHoleRepeatKind.GRID, columns: 2, rows: 1, stepX: Number.NaN, stepY: 15 },
    { kind: EHoleRepeatKind.GRID, columns: 2, rows: 1, stepX: 1, stepY: Infinity },
    { kind: EHoleRepeatKind.CIRCLE, count: 1, center: vec2(0, 0) },
  ])("refuse la disposition %o", (repeat) => {
    expect(() => repeatHoleCommand(PLATE, { partId: "a", anchorId: "h0" }, repeat)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("refuse une ancre du contour extérieur", () => {
    const repeat = { kind: EHoleRepeatKind.CIRCLE, count: 2, center: vec2(0, 0) } as const;
    expect(() => repeatHoleCommand(PLATE, { partId: "a", anchorId: "r0" }, repeat)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
