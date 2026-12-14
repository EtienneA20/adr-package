import { describe, expect, it } from "vitest";

import { resolvePlacements } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { pointRefSample } from "./point-ref-sample";

const document = dimensionDocument();
const matrices = resolvePlacements(document);

describe("pointRefSample", () => {
  it("résout une position et un point nommé dans le repère de la pièce et du document", () => {
    const byLocation = pointRefSample(
      document,
      { partId: "b", location: { anchorId: "p2", t: 0 } },
      matrices,
    );
    expect(byLocation.sample.point).toEqual({ x: 5, y: 5 });
    expect(byLocation.world).toEqual({ x: 35, y: 5 });
    const named = pointRefSample(document, { partId: "a", namedPoint: "milieu" }, matrices);
    expect(named.location).toEqual({ anchorId: "o1", t: 0.5 });
    expect(named.world).toEqual({ x: 30, y: 5 });
    expect(named.part.id).toBe("a");
  });

  it("lève une erreur pour une pièce, un point nommé ou une ancre absents", () => {
    const cases = [
      [{ partId: "z", namedPoint: "début" }, EShapeErrorCode.PART_NOT_FOUND],
      [{ partId: "a", namedPoint: "perdu" }, EShapeErrorCode.NAMED_POINT_NOT_FOUND],
      [{ partId: "a", location: { anchorId: "z", t: 0 } }, EShapeErrorCode.ANCHOR_NOT_FOUND],
    ] as const;
    for (const [ref, code] of cases) {
      expect(() => pointRefSample(document, ref, matrices)).toThrow(
        expect.objectContaining({ code }),
      );
    }
  });
});
