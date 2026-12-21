import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import {
  createAnchor,
  createCirclePath,
  createPath,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
import { EShapeErrorCode } from "../../errors";
import { samplePath } from "../../path";
import { pointArbitrary, sequentialIds, starPathArbitrary } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { closestPoint } from "./closest-point";

describe("closestPoint", () => {
  it("projette un point sur un côté d'un rectangle", () => {
    const rectangle = createRectanglePath(vec2(0, 0), 10, 10, { createId: sequentialIds() });
    const hit = closestPoint(rectangle, vec2(5, -3), { precision: 1e-9 });
    expect(hit.point.x).toBeCloseTo(5, 6);
    expect(hit.point.y).toBeCloseTo(0, 6);
    expect(hit.distance).toBeCloseTo(3, 6);
    expect(hit.location.anchorId).toBe("a0");
  });

  it("trouve le point d'un cercle à la précision demandée", () => {
    const circle = createCirclePath(vec2(0, 0), 10, { tolerance: 1e-9 });
    const hit = closestPoint(circle, vec2(30, 40), { precision: 1e-9 });
    expect(hit.distance).toBeCloseTo(40, 7);
    expect(hit.point.x).toBeCloseTo(6, 6);
    expect(hit.point.y).toBeCloseTo(8, 6);
  });

  it("rapporte la fin d'un segment à l'ancre suivante", () => {
    const rectangle = createRectanglePath(vec2(0, 0), 10, 10, { createId: sequentialIds() });
    expect(closestPoint(rectangle, vec2(12, -2)).location).toEqual({ anchorId: "a1", t: 0 });
    const open = createPolylinePath([vec2(0, 0), vec2(10, 0)], {
      closed: false,
      createId: sequentialIds(),
    });
    expect(closestPoint(open, vec2(15, 1)).location).toEqual({ anchorId: "a1", t: 0 });
  });

  it("converge sur un segment droit à poignées nulles (vitesse nulle aux extrémités)", () => {
    const path = createPolylinePath([vec2(0, -0.8582754300477081), vec2(0, -2.163254378765657)], {
      closed: false,
    });
    expect(
      closestPoint(path, vec2(0, -2.0188547246244877), { precision: 1e-9 }).distance,
    ).toBeLessThan(1e-8);
  });

  it("supporte un segment réduit à un point", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(0, 0), vec2(10, 0)], { closed: false });
    expect(closestPoint(path, vec2(-3, 4)).distance).toBeCloseTo(5, 9);
  });

  it("gère une ancre seule", () => {
    const path = createPath([createAnchor(vec2(1, 1), { id: "x" })], false);
    expect(closestPoint(path, vec2(4, 5))).toEqual({
      location: { anchorId: "x", t: 0 },
      point: vec2(1, 1),
      distance: 5,
    });
  });

  it("reste juste au centre d'un cercle, où tous les points sont équidistants", () => {
    const circle = createCirclePath(vec2(0, 0), 10);
    expect(closestPoint(circle, vec2(0, 0)).distance).toBeCloseTo(10, 2);
  });

  it("n'est jamais plus loin qu'un point échantillonné du tracé", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), pointArbitrary(600), (path, target) => {
        const hit = closestPoint(path, target);
        expect(vec2Distance(samplePath(path, hit.location).point, hit.point)).toBeLessThan(1e-9);
        for (const anchor of path.anchors) {
          for (const t of [0, 0.25, 0.5, 0.75]) {
            const sample = samplePath(path, { anchorId: anchor.id, t }).point;
            expect(hit.distance).toBeLessThanOrEqual(vec2Distance(sample, target) + 1e-4);
          }
        }
      }),
      { numRuns: 60 },
    );
  });

  it("lève INVALID_PATH pour un tracé vide et INVALID_ARGUMENT pour une précision nulle", () => {
    expect(() => closestPoint(createPath([], true), vec2(0, 0))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
    expect(() =>
      closestPoint(createRectanglePath(vec2(0, 0), 1, 1), vec2(0, 0), { precision: 0 }),
    ).toThrow("precision");
  });
});
