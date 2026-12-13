import { describe, expect, it } from "vitest";

import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { EValidationIssueCode } from "../validation-issue-code";
import { structureIssues } from "./structure-issues";

describe("structureIssues", () => {
  it("ne signale rien pour un contour bien formé", () => {
    expect(structureIssues({ outer: square("o", vec2(0, 0), 1), holes: [] })).toEqual([]);
  });

  it("localise un tracé ouvert sur sa première ancre", () => {
    const open = { ...square("h", vec2(0, 0), 1), closed: false };
    const [issue] = structureIssues({ outer: square("o", vec2(0, 0), 5), holes: [open] });
    expect(issue).toMatchObject({
      code: EValidationIssueCode.OPEN_PATH,
      message: "Le trou n° 1 n'est pas fermé.",
      location: { anchorId: "h0", t: 0 },
    });
  });

  it("signale une position non finie", () => {
    const path = square("o", vec2(0, 0), 1);
    const broken = {
      ...path,
      anchors: path.anchors.map((a, i) => (i === 0 ? { ...a, position: vec2(0, Infinity) } : a)),
    };
    expect(structureIssues({ outer: broken, holes: [] }).map((issue) => issue.code)).toEqual([
      EValidationIssueCode.NON_FINITE_COORDINATE,
    ]);
  });
});
