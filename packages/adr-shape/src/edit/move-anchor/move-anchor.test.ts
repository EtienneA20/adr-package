import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createCirclePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { arcPathArbitrary, maxArcDeviation, pointArbitrary, sequentialIds } from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2 } from "../../vector";
import { moveAnchor } from "./move-anchor";

describe("moveAnchor", () => {
  it("déplace l'ancre avec ses poignées et partage les autres", () => {
    const circle = createCirclePath(vec2(0, 0), 10, { createId: sequentialIds() });
    const next = moveAnchor(circle, "a1", vec2(0, 12));
    expect(next.anchors[1]).toMatchObject({
      position: vec2(0, 12),
      handleIn: circle.anchors[1]?.handleIn,
    });
    expect(next.anchors[2]).toBe(circle.anchors[2]);
    expect(circle.anchors[1]?.position).not.toEqual(vec2(0, 12));
  });

  it("garde des origines d'arc valides", async () => {
    await fc.assert(
      fc.property(arcPathArbitrary(), fc.nat(), pointArbitrary(300), (path, rank, position) => {
        const next = moveAnchor(path, path.anchors[rank % path.anchors.length]!.id, position);
        expect(maxArcDeviation(next)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
      }),
    );
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    expect(() => moveAnchor(createCirclePath(vec2(0, 0), 1), "zz", vec2(0, 0))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
