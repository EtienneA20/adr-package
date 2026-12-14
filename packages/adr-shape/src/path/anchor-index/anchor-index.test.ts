import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { anchorIndex, findAnchorIndex } from "./anchor-index";

const PATH = createPolylinePath([vec2(0, 0), vec2(1, 0), vec2(1, 1)], {
  createId: sequentialIds(),
});

describe("anchorIndex", () => {
  it("renvoie la position de l'ancre", () => {
    expect(anchorIndex(PATH, "a0")).toBe(0);
    expect(anchorIndex(PATH, "a2")).toBe(2);
  });

  it("lève ANCHOR_NOT_FOUND pour un identifiant inconnu", () => {
    expect(() => anchorIndex(PATH, "zz")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});

describe("findAnchorIndex", () => {
  it("renvoie undefined pour un identifiant inconnu", () => {
    expect(findAnchorIndex(PATH, "zz")).toBeUndefined();
    expect(findAnchorIndex(PATH, "a1")).toBe(1);
  });
});
