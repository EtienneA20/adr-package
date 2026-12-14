import { describe, expect, it } from "vitest";

import { createAnchor, createPath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { resolveLocation } from "./resolve-location";

const OPEN = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10)], {
  createId: sequentialIds(),
  closed: false,
});

describe("resolveLocation", () => {
  it("résout une position sur le segment sortant", () => {
    const resolved = resolveLocation(OPEN, { anchorId: "a1", t: 0.25 });
    expect(resolved.index).toBe(1);
    expect(resolved.t).toBe(0.25);
    expect(resolved.segment.p0).toEqual(vec2(10, 0));
  });

  it("ramène la dernière ancre d'un tracé ouvert à la fin du segment précédent", () => {
    expect(resolveLocation(OPEN, { anchorId: "a2", t: 0 })).toMatchObject({ index: 1, t: 1 });
  });

  it("refuse t ≠ 0 sur la dernière ancre d'un tracé ouvert", () => {
    expect(() => resolveLocation(OPEN, { anchorId: "a2", t: 0.5 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
    );
  });

  it("refuse t hors de [0, 1]", () => {
    expect(() => resolveLocation(OPEN, { anchorId: "a0", t: 2 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
    );
  });

  it("lève INVALID_PATH pour un tracé sans segment", () => {
    const single = createPath([createAnchor(vec2(0, 0), { id: "only" })], false);
    expect(() => resolveLocation(single, { anchorId: "only", t: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
