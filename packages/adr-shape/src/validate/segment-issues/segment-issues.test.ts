import { describe, expect, it } from "vitest";

import { createArcPath } from "../../create";
import { vec2 } from "../../vector";
import { EValidationIssueCode } from "../validation-issue-code";
import { segmentIssues } from "./segment-issues";

describe("segmentIssues", () => {
  const arc = createArcPath({
    center: vec2(0, 0),
    radius: 10,
    startAngle: 0,
    sweepAngle: Math.PI / 2,
  });

  it("accepte un arc cohérent", () => {
    expect(segmentIssues(arc, 0.01, 0.01)).toEqual([]);
  });

  it("signale une origine d'arc portée par une ancre sans segment sortant", () => {
    const first = arc.anchors[0];
    const last = arc.anchors.at(-1);
    const path = {
      ...arc,
      anchors: arc.anchors.map((a) => (a === last ? { ...a, arc: first?.arc } : a)),
    };
    const issues = segmentIssues(path, 0.01, 0.01);
    expect(issues.map((issue) => [issue.code, issue.location?.anchorId])).toEqual([
      [EValidationIssueCode.ARC_ORIGIN_MISMATCH, last?.id],
    ]);
  });

  it("signale un segment plus court que le minimum", () => {
    const codes = segmentIssues(arc, 100, 0.01).map((issue) => issue.code);
    expect(codes).toHaveLength(arc.anchors.length - 1);
    expect(new Set(codes)).toEqual(new Set([EValidationIssueCode.SHORT_SEGMENT]));
  });
});
