import { describe, expect, it } from "vitest";

import { findPart, resolvePlacements } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { dimensionValue, findEdgeRange } from "./dimension-value";

const document = dimensionDocument();

describe("findEdgeRange", () => {
  it("renvoie la plage nommée, ou lève INVALID_ARGUMENT", () => {
    const part = findPart(document, "a");
    expect(findEdgeRange(part, "bord").start).toEqual({ anchorId: "o0", t: 0.25 });
    expect(() => findEdgeRange(part, "aucune")).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_ARGUMENT,
        details: { partId: "a", edgeRange: "aucune" },
      }),
    );
  });
});

describe("dimensionValue", () => {
  it("mesure chaque type de cote avec des matrices déjà résolues", () => {
    const matrices = resolvePlacements(document);
    const values = document.dimensions.map((dimension) =>
      dimensionValue(document, dimension, matrices),
    );
    const expected = [10, 15, 75, 23.4375, 10, 5];
    values.forEach((value, index) => {
      expect(value).toBeCloseTo(expected[index] ?? NaN, 6);
    });
  });
});
