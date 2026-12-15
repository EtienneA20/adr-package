import { describe, expect, it, vi } from "vitest";

import { createContour, createPath } from "../../create";
import { EAnchorKind } from "../../path";
import { square } from "../../test-utils";
import { translationMatrix } from "../../transform";
import { vec2 } from "../../vector";
import { type IPathContext, traceContour, traceSegment } from "./trace-contour";

/**
 * Contexte espion.
 *
 * @returns Le contexte et ses appels.
 */
function spyContext() {
  const context = { moveTo: vi.fn(), bezierCurveTo: vi.fn(), closePath: vi.fn() };
  return context satisfies IPathContext;
}

describe("traceContour", () => {
  it("trace l'extérieur et les trous, transformés, en Bézier fermées", () => {
    const context = spyContext();
    const contour = createContour(square("o", vec2(0, 0), 10), [square("h", vec2(4, 4), 2, true)]);
    traceContour(context, contour, translationMatrix(5, 0));
    expect(context.moveTo.mock.calls).toEqual([
      [5, 0],
      [9, 6],
    ]);
    expect(context.bezierCurveTo).toHaveBeenCalledTimes(8);
    expect(context.bezierCurveTo.mock.calls[0]).toEqual([5, 0, 15, 0, 15, 0]);
    expect(context.closePath).toHaveBeenCalledTimes(2);
  });

  it("laisse ouvert un tracé ouvert et ignore un tracé vide", () => {
    const context = spyContext();
    const zero = vec2(0, 0);
    const anchor = (id: string, x: number) => ({
      id,
      position: vec2(x, 0),
      handleIn: zero,
      handleOut: zero,
      kind: EAnchorKind.SHARP,
    });
    const open = createPath([anchor("a", 0), anchor("b", 1)], false);
    traceContour(
      context,
      { outer: open, holes: [{ anchors: [], closed: true }] },
      translationMatrix(0, 0),
    );
    expect(context.moveTo).toHaveBeenCalledTimes(1);
    expect(context.closePath).not.toHaveBeenCalled();
  });
});

describe("traceSegment", () => {
  it("trace une Bézier isolée", () => {
    const context = spyContext();
    traceSegment(context, { p0: vec2(0, 0), p1: vec2(1, 2), p2: vec2(3, 4), p3: vec2(5, 6) });
    expect(context.moveTo).toHaveBeenCalledWith(0, 0);
    expect(context.bezierCurveTo).toHaveBeenCalledWith(1, 2, 3, 4, 5, 6);
  });
});
