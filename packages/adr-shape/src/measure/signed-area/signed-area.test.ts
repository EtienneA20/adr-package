import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import {
  createCirclePath,
  createContour,
  createPath,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
import { EShapeErrorCode } from "../../errors";
import { starPathArbitrary } from "../../test-utils";
import { vec2 } from "../../vector";
import { contourArea, signedArea } from "./signed-area";

describe("signedArea", () => {
  it("est positive dans le sens trigonométrique, négative dans le sens horaire", () => {
    const square = [vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)];
    expect(signedArea(createPolylinePath(square))).toBeCloseTo(100, 12);
    expect(signedArea(createPolylinePath([...square].reverse()))).toBeCloseTo(-100, 12);
  });

  it("est exacte pour un cercle (à l'écart de l'approximation cubique près)", () => {
    const circle = createCirclePath(vec2(1000, -2000), 10, { tolerance: 1e-9 });
    expect(signedArea(circle)).toBeCloseTo(100 * Math.PI, 5);
  });

  it("vaut 0 pour un tracé fermé sans ancre", () => {
    expect(signedArea(createPath([], true))).toBe(0);
  });

  it("ne dépend pas de l'ancre de départ", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), fc.nat(), (path, shift) => {
        const offset = shift % path.anchors.length;
        const rotated = {
          ...path,
          anchors: [...path.anchors.slice(offset), ...path.anchors.slice(0, offset)],
        };
        expect(signedArea(rotated)).toBeCloseTo(signedArea(path), 6);
        expect(signedArea(path)).toBeGreaterThan(0);
      }),
    );
  });

  it("lève INVALID_PATH pour un tracé ouvert", () => {
    const open = createPolylinePath([vec2(0, 0), vec2(1, 0), vec2(0, 1)], { closed: false });
    expect(() => signedArea(open)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });
});

describe("contourArea", () => {
  it("déduit les trous quel que soit leur sens", () => {
    const outer = createRectanglePath(vec2(0, 0), 10, 10);
    const hole = createPolylinePath([vec2(2, 2), vec2(2, 4), vec2(4, 4), vec2(4, 2)]);
    const other = createRectanglePath(vec2(6, 6), 1, 2);
    expect(contourArea(createContour(outer, [hole, other]))).toBeCloseTo(94, 12);
  });

  it("vaut l'aire de l'extérieur sans trou, même parcouru dans le sens horaire", () => {
    const outer = createPolylinePath([vec2(0, 0), vec2(0, 3), vec2(3, 0)]);
    expect(contourArea(createContour(outer))).toBeCloseTo(4.5, 12);
  });
});
