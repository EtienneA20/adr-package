import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { arcOriginDeviation, EAnchorKind, pathSegments } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { arcAnchors } from "./arc-anchors";

const OPTIONS = { createId: sequentialIds(), endKind: EAnchorKind.CORNER };
const ARC = { center: vec2(0, 0), radius: 3, startAngle: 0, sweepAngle: Math.PI };

describe("arcAnchors", () => {
  it("découpe un demi-cercle en au moins deux segments", () => {
    const anchors = arcAnchors(ARC, OPTIONS);
    expect(anchors.length).toBeGreaterThanOrEqual(3);
    expect(anchors[0]!.kind).toBe(EAnchorKind.CORNER);
    expect(anchors[1]!.kind).toBe(EAnchorKind.SYMMETRIC);
    expect(anchors.at(-1)!.arc).toBeUndefined();
    expect(anchors[0]!.handleIn).toEqual({ x: 0, y: 0 });
  });

  it("ajoute des segments quand la tolérance se resserre ou le rayon grandit", () => {
    const coarse = arcAnchors({ ...ARC, radius: 1000 }, { ...OPTIONS, tolerance: 1 }).length;
    const fine = arcAnchors({ ...ARC, radius: 1000 }, { ...OPTIONS, tolerance: 1e-5 }).length;
    expect(fine).toBeGreaterThan(coarse);
  });

  it("respecte la tolérance et porte une origine d'arc fidèle (D-012)", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: 0.5, max: 1000, noNaN: true }),
        fc.double({ min: -7, max: 7, noNaN: true }),
        fc.double({ min: -6.28, max: 6.28, noNaN: true }).filter((s) => Math.abs(s) > 0.01),
        fc.constantFrom(1e-4, 1e-3, 0.05),
        (radius, startAngle, sweepAngle, tolerance) => {
          const arc = { center: vec2(3, -2), radius, startAngle, sweepAngle };
          const anchors = arcAnchors(arc, { ...OPTIONS, tolerance });
          const segments = pathSegments({ anchors, closed: false });
          segments.forEach((segment, index) => {
            const origin = anchors[index]!.arc!;
            expect(arcOriginDeviation(segment, origin)).toBeLessThanOrEqual(tolerance);
          });
        },
      ),
      { numRuns: 60 },
    );
  });

  it("produit un cercle fermé sans ancre d'extrémité", () => {
    const anchors = arcAnchors(
      { ...ARC, sweepAngle: 2 * Math.PI },
      { ...OPTIONS, endKind: EAnchorKind.SYMMETRIC, closed: true },
    );
    expect(anchors).toHaveLength(4);
    expect(anchors.every((anchor) => anchor.arc !== undefined)).toBe(true);
  });

  it.each([
    [{ ...ARC, radius: 0 }, "radius"],
    [{ ...ARC, sweepAngle: 0 }, "balayage"],
    [{ ...ARC, startAngle: Number.NaN }, "startAngle"],
    [{ ...ARC, center: vec2(Number.NaN, 0) }, "center.x"],
  ])("refuse un arc invalide (%o)", (arc, hint) => {
    expect(() => arcAnchors(arc, OPTIONS)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_ARGUMENT,
        message: expect.stringContaining(hint) as unknown,
      }),
    );
  });

  it("refuse une tolérance nulle", () => {
    expect(() => arcAnchors(ARC, { ...OPTIONS, tolerance: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("termine pour un rayon dont la tolérance passe sous la précision des nombres", () => {
    const anchors = arcAnchors({ ...ARC, radius: 1e15 }, OPTIONS);
    expect(anchors.length).toBeLessThan(1000);
  });
});
