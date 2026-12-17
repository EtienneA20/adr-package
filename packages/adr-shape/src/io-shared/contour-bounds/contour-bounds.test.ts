import { describe, expect, it } from "vitest";

import { createArcPath, createCirclePath, createContour, createPolylinePath } from "../../create";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { contoursBounds, unionBounds } from "./contour-bounds";

describe("unionBounds", () => {
  it("réunit deux boîtes, ou rend la seconde sans première", () => {
    const b = { minX: 0, minY: 0, maxX: 1, maxY: 1 };
    expect(unionBounds(undefined, b)).toBe(b);
    expect(unionBounds({ minX: -1, minY: 0.5, maxX: 0.5, maxY: 3 }, b)).toEqual({
      minX: -1,
      minY: 0,
      maxX: 1,
      maxY: 3,
    });
  });
});

describe("contoursBounds", () => {
  it("compte les arcs exactement et ignore les trous", () => {
    expect(contoursBounds([])).toBeUndefined();
    const circle = createContour(createCirclePath(vec2(10, 0), 5));
    expect(contoursBounds([circle])).toEqual({ minX: 5, minY: -5, maxX: 15, maxY: 5 });
    const half = createArcPath(
      { center: vec2(0, 0), radius: 2, startAngle: 0, sweepAngle: Math.PI },
      { createId: sequentialIds() },
    );
    const bounds = contoursBounds([
      createContour({ ...half, closed: true }, [
        createPolylinePath([vec2(-50, 0), vec2(0, 50), vec2(0, 0)]),
      ]),
    ]);
    expect(bounds?.minY).toBeCloseTo(0, 12);
    expect(bounds?.maxY).toBeCloseTo(2, 12);
    expect(bounds?.minX).toBeCloseTo(-2, 12);
  });
});
