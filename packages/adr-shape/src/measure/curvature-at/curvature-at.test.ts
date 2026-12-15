import { describe, expect, it } from "vitest";

import { createCirclePath, createPolylinePath } from "../../create";
import { reversePath } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { curvatureAt } from "./curvature-at";

describe("curvatureAt", () => {
  it("vaut l'inverse du rayon sur un cercle parcouru dans le sens trigonométrique", () => {
    // Les cubiques n'approchent l'arc qu'à 1 % près en courbure (moins aux extrémités).
    const circle = createCirclePath(vec2(3, -2), 10, { createId: sequentialIds() });
    for (const t of [0, 0.25, 0.5, 1]) {
      expect(Math.abs(1 / curvatureAt(circle, { anchorId: "a1", t }) - 10)).toBeLessThan(0.1);
    }
  });

  it("est négative sur un cercle parcouru dans le sens horaire", () => {
    const circle = reversePath(createCirclePath(vec2(0, 0), 4, { createId: sequentialIds() }));
    expect(curvatureAt(circle, { anchorId: "a0", t: 0.5 })).toBeCloseTo(-0.25, 2);
  });

  it("vaut 0 sur un segment droit", () => {
    const line = createPolylinePath([vec2(0, 0), vec2(10, 5)], {
      closed: false,
      createId: sequentialIds(),
    });
    expect(curvatureAt(line, { anchorId: "a0", t: 0.3 })).toBe(0);
    expect(curvatureAt(line, { anchorId: "a1", t: 0 })).toBe(0);
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    const circle = createCirclePath(vec2(0, 0), 4, { createId: sequentialIds() });
    expect(() => curvatureAt(circle, { anchorId: "z", t: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
