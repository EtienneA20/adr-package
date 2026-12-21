import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { pointArbitrary, square } from "../../test-utils";
import { applyToPoint } from "../../transform";
import { vec2, vec2Distance } from "../../vector";
import { createDocument } from "../create-document";
import { createPart } from "../create-part";
import { freePlacement } from "../free-placement";
import { namedPointPosition } from "../named-point-position";
import { EPlacementKind } from "../placement-kind";
import { resolvePlacements } from "./resolve-placements";

const contour = createContour(square("o", vec2(0, 0), 10));
const namedPoints = [
  { name: "début", location: { anchorId: "o0", t: 0 } },
  { name: "fin", location: { anchorId: "o1", t: 0 } },
];
const anchored = (targetPartId: string, rotation = 0, mirrored = false) => ({
  kind: EPlacementKind.ANCHORED,
  targetPartId,
  targetPoint: "fin",
  point: "début",
  rotation,
  mirrored,
});
/** Point arrondi au nanomètre (−0 ramené à 0), pour comparer des positions calculées. */
const rounded = ({ x, y }: { x: number; y: number }) => ({
  x: Math.round(x * 1e9) / 1e9 + 0,
  y: Math.round(y * 1e9) / 1e9 + 0,
});

describe("resolvePlacements", () => {
  it("applique miroir, rotation puis translation d'un placement libre", () => {
    const a = createPart(contour, {
      id: "a",
      placement: freePlacement(vec2(100, 0), Math.PI / 2, true),
    });
    const matrix = resolvePlacements(createDocument({ parts: [a] })).get("a");
    // (10, 0) → miroir (−10, 0) → rotation (0, −10) → translation (100, −10).
    expect(rounded(applyToPoint(matrix!, vec2(10, 0)))).toEqual({ x: 100, y: -10 });
  });

  it("place une chaîne d'ancrages, quel que soit l'ordre des pièces", () => {
    const a = createPart(contour, {
      id: "a",
      namedPoints,
      placement: freePlacement(vec2(100, 0), Math.PI / 2),
    });
    const b = createPart(contour, { id: "b", namedPoints, placement: anchored("a") });
    const c = createPart(contour, {
      id: "c",
      namedPoints,
      placement: anchored("b", Math.PI / 2, true),
    });
    const matrices = resolvePlacements(createDocument({ parts: [c, b, a] }));
    // Fin de a : (10, 0) → (100, 10). b suit l'orientation de a.
    expect(rounded(applyToPoint(matrices.get("b")!, vec2(0, 0)))).toEqual({ x: 100, y: 10 });
    expect(rounded(applyToPoint(matrices.get("b")!, vec2(10, 0)))).toEqual({ x: 100, y: 20 });
    // c : début sur la fin de b (100, 20), retourné puis tourné de 90° de plus que b.
    expect(rounded(applyToPoint(matrices.get("c")!, vec2(0, 0)))).toEqual({ x: 100, y: 20 });
    expect(rounded(applyToPoint(matrices.get("c")!, vec2(10, 0)))).toEqual({ x: 110, y: 20 });
  });

  it("garde le point d'une pièce ancrée sur le point de sa cible", async () => {
    await fc.assert(
      fc.property(
        pointArbitrary(500),
        fc.double({ min: -7, max: 7, noNaN: true }),
        fc.double({ min: -7, max: 7, noNaN: true }),
        fc.tuple(fc.boolean(), fc.boolean()),
        (position, targetRotation, rotation, [targetMirrored, mirrored]) => {
          const a = createPart(contour, {
            id: "a",
            namedPoints,
            placement: freePlacement(position, targetRotation, targetMirrored),
          });
          const b = createPart(contour, {
            id: "b",
            namedPoints,
            placement: anchored("a", rotation, mirrored),
          });
          const matrices = resolvePlacements(createDocument({ parts: [a, b] }));
          const target = applyToPoint(matrices.get("a")!, namedPointPosition(a, "fin"));
          const point = applyToPoint(matrices.get("b")!, namedPointPosition(b, "début"));
          expect(vec2Distance(target, point)).toBeLessThan(1e-9);
        },
      ),
    );
  });

  it("lève INVALID_PLACEMENT pour un document construit à la main avec un cycle", () => {
    const a = { ...createPart(contour, { id: "a", namedPoints }), placement: anchored("a") };
    const document = { ...createDocument(), parts: [a] };
    expect(() => resolvePlacements(document)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PLACEMENT }),
    );
  });

  it("résout une longue file de pièces ancrées sans épuiser la pile, cible déclarée après", () => {
    const count = 20_000;
    const parts = Array.from({ length: count }, (_, index) => ({
      ...createPart(contour, { id: String(index), namedPoints }),
      placement: index === count - 1 ? freePlacement() : anchored(String(index + 1)),
    }));
    const document = { ...createDocument(), parts };
    const matrices = resolvePlacements(document);
    expect(matrices.size).toBe(count);
    expect(resolvePlacements({ ...document })).toBe(matrices);
  });
});
