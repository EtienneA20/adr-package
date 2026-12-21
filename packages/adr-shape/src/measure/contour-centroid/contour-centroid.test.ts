import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import {
  createCirclePath,
  createContour,
  createPath,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
import { EShapeErrorCode } from "../../errors";
import { starPathArbitrary } from "../../test-utils";
import { vec2 } from "../../vector";
import { contourCentroid } from "./contour-centroid";

describe("contourCentroid", () => {
  it("donne le centre d'un rectangle", () => {
    const centroid = contourCentroid(createContour(createRectanglePath(vec2(0, 0), 4, 2)));
    expect(centroid.x).toBeCloseTo(2, 12);
    expect(centroid.y).toBeCloseTo(1, 12);
  });

  it("donne le centre d'un cercle loin de l'origine", () => {
    const centroid = contourCentroid(createContour(createCirclePath(vec2(1e5, -3e4), 7)));
    expect(centroid.x).toBeCloseTo(1e5, 8);
    expect(centroid.y).toBeCloseTo(-3e4, 8);
  });

  it("déduit un trou, quel que soit son sens", () => {
    const outer = createRectanglePath(vec2(0, 0), 4, 2);
    const hole = createPolylinePath([vec2(2, 0), vec2(2, 2), vec2(4, 2), vec2(4, 0)]);
    const centroid = contourCentroid(createContour(outer, [hole]));
    expect(centroid.x).toBeCloseTo(1, 12);
    expect(centroid.y).toBeCloseTo(1, 12);
  });

  it("ne dépend pas du sens de parcours de l'extérieur", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), (path) => {
        const reversed = createPath(
          [...path.anchors].reverse().map((anchor) => ({
            ...anchor,
            handleIn: anchor.handleOut,
            handleOut: anchor.handleIn,
          })),
          true,
        );
        const a = contourCentroid(createContour(path));
        const b = contourCentroid(createContour(reversed));
        expect(a.x).toBeCloseTo(b.x, 6);
        expect(a.y).toBeCloseTo(b.y, 6);
      }),
    );
  });

  it("lève INVALID_PATH pour une aire nulle", () => {
    const flat = createPolylinePath([vec2(0, 0), vec2(5, 0), vec2(10, 0)]);
    expect(() => contourCentroid(createContour(flat))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
    expect(() => contourCentroid(createContour(createPath([], true)))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
