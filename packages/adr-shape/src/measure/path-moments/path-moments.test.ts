import { describe, expect, it } from "vitest";

import { createPolylinePath, createRectanglePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { pathMoments } from "./path-moments";

describe("pathMoments", () => {
  it("calcule l'aire et les moments d'un rectangle", () => {
    const moments = pathMoments(createRectanglePath(vec2(0, 0), 4, 2), vec2(0, 0));
    expect(moments.area).toBeCloseTo(8, 12);
    expect(moments.mx / moments.area).toBeCloseTo(2, 12);
    expect(moments.my / moments.area).toBeCloseTo(1, 12);
  });

  it("donne des moments relatifs à l'origine choisie", () => {
    const moments = pathMoments(createRectanglePath(vec2(0, 0), 4, 2), vec2(1, 1));
    expect(moments.mx / moments.area).toBeCloseTo(1, 12);
    expect(moments.my / moments.area).toBeCloseTo(0, 12);
  });

  it("lève INVALID_PATH pour un tracé ouvert", () => {
    const open = createPolylinePath([vec2(0, 0), vec2(1, 0), vec2(0, 1)], { closed: false });
    expect(() => pathMoments(open, vec2(0, 0))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
