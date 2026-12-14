import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createPart } from "../create-part";
import { namedPointPosition } from "./named-point-position";

const part = createPart(
  createContour(square("o", vec2(0, 0), 10), [square("h", vec2(4, 4), 2, true)]),
  {
    id: "p",
    namedPoints: [
      { name: "milieu", location: { anchorId: "o0", t: 0.5 } },
      { name: "trou", location: { anchorId: "h0", t: 0 } },
      { name: "perdu", location: { anchorId: "x", t: 0 } },
    ],
  },
);

describe("namedPointPosition", () => {
  it("donne la position d'un point de l'extérieur ou d'un trou", () => {
    expect(namedPointPosition(part, "milieu")).toEqual({ x: 5, y: 0 });
    expect(namedPointPosition(part, "trou")).toEqual({ x: 4, y: 6 });
  });

  it("lève NAMED_POINT_NOT_FOUND ou ANCHOR_NOT_FOUND", () => {
    expect(() => namedPointPosition(part, "absent")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.NAMED_POINT_NOT_FOUND }),
    );
    expect(() => namedPointPosition(part, "perdu")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
