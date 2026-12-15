import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { worldToScreen } from "../viewport-transform";
import { fitViewport } from "./fit-viewport";

describe("fitViewport", () => {
  it("centre la zone et la fait tenir dans la taille, marge comprise", () => {
    const viewport = fitViewport(
      { minX: 0, minY: 0, maxX: 100, maxY: 50 },
      { width: 240, height: 240 },
      20,
    );
    expect(viewport.zoom).toBe(2);
    expect(worldToScreen(viewport, vec2(0, 50))).toEqual(vec2(20, 70));
    expect(worldToScreen(viewport, vec2(100, 0))).toEqual(vec2(220, 170));
  });

  it("montre une zone plate ou ponctuelle sans division par zéro", () => {
    const flat = fitViewport(
      { minX: 0, minY: 5, maxX: 10, maxY: 5 },
      { width: 120, height: 100 },
      10,
    );
    expect(flat.zoom).toBe(10);
    const point = fitViewport({ minX: 3, minY: 4, maxX: 3, maxY: 4 }, { width: 100, height: 100 });
    expect(point.zoom).toBe(1);
    expect(worldToScreen(point, vec2(3, 4))).toEqual(vec2(50, 50));
  });

  it("lève INVALID_ARGUMENT pour une taille nulle ou une marge trop grande", () => {
    const bounds = { minX: 0, minY: 0, maxX: 1, maxY: 1 };
    for (const [size, margin] of [
      [{ width: 0, height: 10 }, 0],
      [{ width: 10, height: 10 }, 5],
      [{ width: 10, height: 10 }, -1],
    ] as const) {
      expect(() => fitViewport(bounds, size, margin)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });
});
