import { describe, expect, it } from "vitest";

import { createPath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { nonEmptyAnchors } from "./non-empty-path";

describe("nonEmptyAnchors", () => {
  it("renvoie les ancres d'un tracé non vide", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(1, 0)], { closed: false });
    expect(nonEmptyAnchors(path)).toEqual(path.anchors);
  });

  it("lève INVALID_PATH pour un tracé sans ancre", () => {
    expect(() => nonEmptyAnchors(createPath([], true))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
