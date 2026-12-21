import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { bezierPoint } from "../../bezier";
import { EShapeErrorCode } from "../../errors";
import { closestPoint } from "../../measure";
import { EAnchorKind, flattenPath } from "../../path";
import { cubicArbitrary, sequentialIds, starPathArbitrary } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { fitPolyline } from "./fit-polyline";

/** Précision des mesures de contrôle, très en dessous des tolérances testées. */
const FINE = { precision: 1e-9 };

const square = [vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)];

describe("fitPolyline", () => {
  it("rend un polygone sous forme d'ancres SHARP sans poignées", () => {
    const path = fitPolyline(square, { closed: true, createId: sequentialIds() });
    expect(path.closed).toBe(true);
    expect(path.anchors.map((anchor) => anchor.position)).toEqual(square);
    expect(path.anchors.every((anchor) => anchor.kind === EAnchorKind.SHARP)).toBe(true);
    expect(path.anchors.map((anchor) => anchor.id)).toEqual(["a0", "a1", "a2", "a3"]);
  });

  it("ignore les doublons consécutifs et le point de fermeture répété", () => {
    const path = fitPolyline([...square, square[3]!, square[0]!], { closed: true });
    expect(path.anchors).toHaveLength(4);
    expect(fitPolyline([vec2(0, 0), vec2(0, 0), vec2(5, 0)]).anchors).toHaveLength(2);
  });

  it("ajuste un cercle échantillonné en quelques ancres lisses", () => {
    const circle = Array.from({ length: 72 }, (_, index) => {
      const angle = (index / 72) * 2 * Math.PI;
      return vec2(50 * Math.cos(angle), 50 * Math.sin(angle));
    });
    const path = fitPolyline(circle, { closed: true, tolerance: 0.05 });
    expect(path.anchors.length).toBeLessThan(12);
    expect(path.anchors.every((anchor) => anchor.kind === EAnchorKind.SMOOTH)).toBe(true);
    for (const point of circle)
      expect(closestPoint(path, point, FINE).distance).toBeLessThanOrEqual(0.05 + 1e-6);
  });

  it("reste sobre sur des points inégalement espacés (tangentes de Bessel)", () => {
    // Pas alternés de 0,4° et 2°, comme une polyligne issue d'un décalage : la différence
    // centrale fausserait les tangentes aux découpes et multiplierait les cubiques.
    const angles = Array.from(
      { length: 300 },
      (_, index) => (index >> 1) * 2.4 + (index % 2) * 0.4,
    );
    const circle = angles.map((degrees) => {
      const angle = (degrees * Math.PI) / 180;
      return vec2(12 * Math.cos(angle), 12 * Math.sin(angle));
    });
    const path = fitPolyline(circle, { closed: true, tolerance: 0.0025 });
    expect(path.anchors.length).toBeLessThan(16);
    for (const point of circle)
      expect(closestPoint(path, point, FINE).distance).toBeLessThanOrEqual(0.0025 + 1e-6);
  });

  // Délai étendu : propriété coûteuse, lente sous la couverture et la charge de la suite complète.
  it("laisse chaque point d'un contour échantillonné à moins de la tolérance", async () => {
    await fc.assert(
      fc.property(
        starPathArbitrary({ curved: true }),
        fc.double({ min: 0.02, max: 1, noNaN: true }),
        (source, tolerance) => {
          const { points } = flattenPath(source, { tolerance: 0.05 });
          const path = fitPolyline(points, { closed: true, tolerance });
          // Un point sur trois : closestPoint parcourt tout le tracé, et le test reste rapide
          // sous la charge de la suite complète avec couverture.
          for (const point of points.filter((_, index) => index % 3 === 0))
            expect(closestPoint(path, point, FINE).distance).toBeLessThanOrEqual(tolerance + 1e-6);
        },
      ),
      { numRuns: 30 },
    );
  }, 60_000);

  it("laisse chaque point d'une courbe ouverte échantillonnée à moins de la tolérance", async () => {
    await fc.assert(
      fc.property(cubicArbitrary(100), (curve) => {
        const points = Array.from({ length: 40 }, (_, index) => bezierPoint(curve, index / 39));
        fc.pre(vec2Distance(curve.p0, curve.p3) > 1);
        const path = fitPolyline(points, { tolerance: 0.1 });
        for (const point of points)
          expect(closestPoint(path, point, FINE).distance).toBeLessThanOrEqual(0.1 + 1e-6);
      }),
      { numRuns: 40 },
    );
  });

  it("fait de chaque point un coin avec un angle nul, d'aucun avec π", () => {
    const zigzag = [vec2(0, 0), vec2(10, 2), vec2(20, 0), vec2(30, 2)];
    expect(
      fitPolyline(zigzag, { cornerAngle: 0 }).anchors.every((a) => a.kind === EAnchorKind.SHARP),
    ).toBe(true);
    const smooth = fitPolyline(zigzag, { cornerAngle: Math.PI, tolerance: 0.01 });
    expect(smooth.anchors.slice(1, -1).every((a) => a.kind === EAnchorKind.SMOOTH)).toBe(true);
  });

  it("supporte un demi-tour sans coin", () => {
    const path = fitPolyline([vec2(0, 0), vec2(10, 0), vec2(0, 0)], {
      cornerAngle: Math.PI,
      tolerance: 0.01,
    });
    expect(closestPoint(path, vec2(10, 0), FINE).distance).toBeLessThanOrEqual(0.01 + 1e-6);
  });

  it("lève INVALID_ARGUMENT pour une polyligne trop courte ou des options invalides", () => {
    expect(() => fitPolyline([vec2(0, 0), vec2(0, 0)])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => fitPolyline([vec2(0, 0), vec2(1, 0)], { closed: true })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => fitPolyline(square, { tolerance: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => fitPolyline(square, { cornerAngle: Number.NaN })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
