import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { square } from "../../test-utils";
import { vec2, type IVec2 } from "../../vector";
import { EValidationIssueCode } from "../validation-issue-code";
import { geometryIssues } from "./geometry-issues";

describe("geometryIssues", () => {
  it("ne signale rien pour un trou horaire bien placé", () => {
    const contour = {
      outer: square("o", vec2(0, 0), 10),
      holes: [square("h", vec2(1, 1), 2, true)],
    };
    expect(geometryIssues(contour, 0.01)).toEqual([]);
  });

  it("ignore la position d'un trou qui coupe un autre trou", () => {
    const contour = {
      outer: square("o", vec2(0, 0), 10),
      holes: [square("h", vec2(1, 1), 4, true), square("k", vec2(3, 3), 4, true)],
    };
    expect(geometryIssues(contour, 0.01).map((issue) => issue.code)).toEqual([
      EValidationIssueCode.PATHS_INTERSECT,
      EValidationIssueCode.PATHS_INTERSECT,
    ]);
  });

  it("borne le nombre d'intersections signalées pour deux tracés", () => {
    // Deux peignes croisés : 20 dents verticales contre 20 dents horizontales.
    const teeth = Array.from({ length: 20 }, (_, i) => [
      vec2(i * 4, -5),
      vec2(i * 4, 85),
      vec2(i * 4 + 2, 85),
      vec2(i * 4 + 2, -5),
    ]).flat();
    const comb = (points: readonly IVec2[]) =>
      createPolylinePath([...points, vec2(90, -10), vec2(-10, -10)]);
    const contour = {
      outer: comb(teeth),
      holes: [comb(teeth.map(({ x, y }) => vec2(y, x)))],
    };
    const crossings = geometryIssues(contour, 0.01).filter(
      ({ code }) => code === EValidationIssueCode.PATHS_INTERSECT,
    );
    expect(crossings).toHaveLength(100);
  });
});
