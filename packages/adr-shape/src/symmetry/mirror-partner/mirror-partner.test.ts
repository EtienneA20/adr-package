import { describe, expect, it } from "vitest";

import { createAnchor, createContour, createPath } from "../../create";
import { mirrorComplete } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { EAnchorKind } from "../../path";
import { sequentialIds, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { mirrorPartner } from "./mirror-partner";

const AXIS = { point: vec2(0, 0), direction: vec2(0, 1) };

const half = createPath(
  [
    createAnchor(vec2(0, 0), { id: "h0" }),
    createAnchor(vec2(10, 5), {
      id: "h1",
      kind: EAnchorKind.SMOOTH,
      handleIn: vec2(0, -3),
      handleOut: vec2(0, 3),
    }),
    createAnchor(vec2(0, 20), { id: "h2" }),
  ],
  false,
);
const contour = createContour(mirrorComplete(half, AXIS, { createId: sequentialIds("m") }), [
  square("g", vec2(-8, 8), 2, true),
  square("d", vec2(6, 8), 2, true),
]);

describe("mirrorPartner", () => {
  it("trouve l'ancre symétrique, dans les deux sens", () => {
    expect(mirrorPartner(contour, "h1", AXIS)).toBe("m0");
    expect(mirrorPartner(contour, "m0", AXIS)).toBe("h1");
  });

  it("rend l'ancre elle-même quand elle est sur l'axe", () => {
    expect(mirrorPartner(contour, "h0", AXIS)).toBe("h0");
    expect(mirrorPartner(contour, "h2", AXIS)).toBe("h2");
  });

  it("cherche aussi la partenaire dans un autre tracé (trous symétriques)", () => {
    expect(mirrorPartner(contour, "g0", AXIS)).toBe("d1");
    expect(mirrorPartner(contour, "d2", AXIS)).toBe("g3");
  });

  it("ne rend rien au-delà de la tolérance", () => {
    const shifted = { point: vec2(0.02, 0), direction: vec2(0, 1) };
    expect(mirrorPartner(contour, "h1", shifted)).toBeUndefined();
    expect(mirrorPartner(contour, "h1", shifted, 0.05)).toBe("m0");
  });

  it("garde la plus proche quand plusieurs ancres sont dans la tolérance", () => {
    expect(mirrorPartner(contour, "h1", AXIS, 100)).toBe("m0");
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    expect(() => mirrorPartner(contour, "x", AXIS)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
