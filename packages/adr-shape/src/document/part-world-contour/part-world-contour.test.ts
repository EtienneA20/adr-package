import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { EOrientation, pathOrientation } from "../../measure";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createDocument } from "../create-document";
import { createPart } from "../create-part";
import { freePlacement } from "../free-placement";
import { partWorldContour } from "./part-world-contour";

const contour = createContour(square("o", vec2(0, 0), 10), [square("h", vec2(4, 4), 2, true)]);
const document = createDocument({
  parts: [createPart(contour, { id: "p", placement: freePlacement(vec2(50, 0), 0, true) })],
});

describe("partWorldContour", () => {
  it("place le contour et rétablit son orientation après un miroir", () => {
    const world = partWorldContour(document, "p");
    expect(world.outer.anchors.map(({ position }) => position.x).sort((a, b) => a - b)).toEqual([
      40, 40, 50, 50,
    ]);
    expect(pathOrientation(world.outer)).toBe(EOrientation.COUNTERCLOCKWISE);
    expect(pathOrientation(world.holes[0]!)).toBe(EOrientation.CLOCKWISE);
  });

  it("lève PART_NOT_FOUND pour une pièce inconnue", () => {
    expect(() => partWorldContour(document, "x")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }),
    );
  });
});
