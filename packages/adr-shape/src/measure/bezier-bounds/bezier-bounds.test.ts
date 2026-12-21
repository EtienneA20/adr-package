import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { bezierPoint } from "../../bezier";
import { createAnchor, createCirclePath, createPath, createRectanglePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { cubicArbitrary } from "../../test-utils";
import { vec2 } from "../../vector";
import { bezierBounds, pathBounds } from "./bezier-bounds";

describe("bezierBounds", () => {
  it("donne la boîte exacte, plus serrée que les points de contrôle", () => {
    const curve = { p0: vec2(0, 0), p1: vec2(0, 10), p2: vec2(10, 10), p3: vec2(10, 0) };
    expect(bezierBounds(curve)).toEqual({ minX: 0, minY: 0, maxX: 10, maxY: 7.5 });
  });

  it("contient tous les points échantillonnés et touche la courbe", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(), (curve) => {
        const box = bezierBounds(curve);
        const points = Array.from({ length: 65 }, (_, index) => bezierPoint(curve, index / 64));
        for (const point of points) {
          expect(point.x).toBeGreaterThanOrEqual(box.minX - 1e-9);
          expect(point.x).toBeLessThanOrEqual(box.maxX + 1e-9);
          expect(point.y).toBeGreaterThanOrEqual(box.minY - 1e-9);
          expect(point.y).toBeLessThanOrEqual(box.maxY + 1e-9);
        }
        const width = Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x));
        expect(box.maxX - box.minX).toBeLessThanOrEqual(
          width + 0.05 * (box.maxX - box.minX) + 1e-9,
        );
      }),
    );
  });
});

describe("pathBounds", () => {
  it("englobe un cercle exactement", () => {
    const box = pathBounds(createCirclePath(vec2(10, 20), 5, { tolerance: 1e-9 }));
    expect(box.minX).toBeCloseTo(5, 8);
    expect(box.maxX).toBeCloseTo(15, 8);
    expect(box.minY).toBeCloseTo(15, 8);
    expect(box.maxY).toBeCloseTo(25, 8);
  });

  it("englobe un rectangle", () => {
    expect(pathBounds(createRectanglePath(vec2(-1, 2), 4, 3))).toEqual({
      minX: -1,
      minY: 2,
      maxX: 3,
      maxY: 5,
    });
  });

  it("se réduit à un point pour une ancre seule", () => {
    const path = createPath([createAnchor(vec2(3, 4))], false);
    expect(pathBounds(path)).toEqual({ minX: 3, minY: 4, maxX: 3, maxY: 4 });
  });

  it("lève INVALID_PATH pour un tracé vide", () => {
    expect(() => pathBounds(createPath([], true))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
