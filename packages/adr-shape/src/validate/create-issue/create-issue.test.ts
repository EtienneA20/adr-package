import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { EIssueSeverity } from "../issue-severity";
import { EValidationIssueCode } from "../validation-issue-code";
import { createIssue } from "./create-issue";

describe("createIssue", () => {
  it("déduit la gravité du code", () => {
    expect(createIssue(EValidationIssueCode.OPEN_PATH, "m").severity).toBe(EIssueSeverity.ERROR);
    expect(createIssue(EValidationIssueCode.SHORT_SEGMENT, "m").severity).toBe(
      EIssueSeverity.WARNING,
    );
  });

  it("recopie la position et le point", () => {
    const location = { anchorId: "a0", t: 0.5 };
    expect(
      createIssue(EValidationIssueCode.SELF_INTERSECTION, "m", { location, point: vec2(1, 2) }),
    ).toEqual({
      code: EValidationIssueCode.SELF_INTERSECTION,
      severity: EIssueSeverity.ERROR,
      message: "m",
      location,
      point: vec2(1, 2),
    });
  });
});
