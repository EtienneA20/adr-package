import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { signedArea } from "../../measure";
import { sequentialIds } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { createRegularPolygonPath } from "./create-regular-polygon-path";

describe("createRegularPolygonPath", () => {
  it("place les sommets sur le cercle, le premier en haut, dans le sens trigonométrique", () => {
    const center = vec2(5, -2);
    const path = createRegularPolygonPath(center, 10, 6, { createId: sequentialIds() });
    expect(path.closed).toBe(true);
    expect(path.anchors).toHaveLength(6);
    expect(path.anchors[0]?.position.x).toBeCloseTo(5, 9);
    expect(path.anchors[0]?.position.y).toBeCloseTo(8, 9);
    for (const { position } of path.anchors)
      expect(vec2Distance(position, center)).toBeCloseTo(10, 9);
    expect(signedArea(path)).toBeCloseTo(((3 * Math.sqrt(3)) / 2) * 100, 6);
  });

  it("tourne le premier sommet sur demande", () => {
    const [first] = createRegularPolygonPath(vec2(0, 0), 4, 3, { rotation: 0 }).anchors;
    expect(first?.position).toEqual(vec2(4, 0));
  });

  it.each([
    [0, 6, 0],
    [5, 2, 0],
    [5, 4.5, 0],
    [5, 6, Number.NaN],
  ])("refuse rayon %s, %s côtés, rotation %s", (radius, sides, rotation) => {
    expect(() => createRegularPolygonPath(vec2(0, 0), radius, sides, { rotation })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
