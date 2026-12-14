import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { EAnchorKind } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { createPolylinePath } from "./create-polyline-path";

describe("createPolylinePath", () => {
  it("crée une ancre SHARP par point, fermée par défaut", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(5, 0)], { createId: sequentialIds() });
    expect(path.closed).toBe(true);
    expect(path.anchors.map((anchor) => [anchor.id, anchor.kind])).toEqual([
      ["a0", EAnchorKind.SHARP],
      ["a1", EAnchorKind.SHARP],
    ]);
  });

  it("crée une ligne brisée ouverte sur demande", () => {
    expect(createPolylinePath([vec2(0, 0)], { closed: false }).closed).toBe(false);
  });

  it("refuse un générateur qui répète un identifiant", () => {
    expect(() => createPolylinePath([vec2(0, 0), vec2(1, 0)], { createId: () => "x" })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
