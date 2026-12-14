import { describe, expect, it } from "vitest";

import { square } from "../../test-utils";
import { vec2 } from "../../vector";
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
});
