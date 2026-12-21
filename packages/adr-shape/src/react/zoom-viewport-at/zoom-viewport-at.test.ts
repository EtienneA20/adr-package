import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { screenToWorld } from "../viewport-transform";
import { zoomViewportAt } from "./zoom-viewport-at";

const viewport = { zoom: 2, offset: vec2(10, 100) };

describe("zoomViewportAt", () => {
  it("garde fixe le point visé (propriété)", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: 0.1, max: 10, noNaN: true }),
        fc.double({ min: -500, max: 500, noNaN: true }),
        fc.double({ min: -500, max: 500, noNaN: true }),
        (factor, x, y) => {
          const anchor = vec2(x, y);
          const zoomed = zoomViewportAt(viewport, anchor, factor);
          const before = screenToWorld(viewport, anchor);
          const after = screenToWorld(zoomed, anchor);
          expect(zoomed.zoom).toBeCloseTo(2 * factor, 9);
          expect(after.x).toBeCloseTo(before.x, 6);
          expect(after.y).toBeCloseTo(before.y, 6);
        },
      ),
    );
  });

  it("ramène le zoom dans les limites", () => {
    expect(zoomViewportAt(viewport, vec2(0, 0), 100, { max: 50 }).zoom).toBe(50);
    expect(zoomViewportAt(viewport, vec2(0, 0), 0.001, { min: 0.5 }).zoom).toBe(0.5);
    expect(zoomViewportAt(viewport, vec2(0, 0), 1e6).zoom).toBe(1000);
  });

  it("lève INVALID_ARGUMENT pour un facteur ou des limites invalides", () => {
    for (const [factor, limits] of [
      [0, {}],
      [2, { min: 0 }],
      [2, { max: Number.NaN }],
      [2, { min: 5, max: 1 }],
    ] as const) {
      expect(() => zoomViewportAt(viewport, vec2(0, 0), factor, limits)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });
});
