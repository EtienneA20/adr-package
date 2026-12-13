import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { EOrientation } from "../orientation";
import { pathOrientation } from "./path-orientation";

const triangle = [vec2(0, 0), vec2(4, 0), vec2(0, 3)];

describe("pathOrientation", () => {
  it("reconnaît les deux sens de parcours", () => {
    expect(pathOrientation(createPolylinePath(triangle))).toBe(EOrientation.COUNTERCLOCKWISE);
    expect(pathOrientation(createPolylinePath([...triangle].reverse()))).toBe(
      EOrientation.CLOCKWISE,
    );
  });

  it("signale un tracé d'aire nulle", () => {
    expect(pathOrientation(createPolylinePath([vec2(0, 0), vec2(5, 0), vec2(10, 0)]))).toBe(
      EOrientation.DEGENERATE,
    );
  });

  it("lève INVALID_PATH pour un tracé ouvert", () => {
    expect(() => pathOrientation(createPolylinePath(triangle, { closed: false }))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});
