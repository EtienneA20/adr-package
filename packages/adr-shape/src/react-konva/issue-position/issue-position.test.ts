import { describe, expect, it } from "vitest";

import { resolvePlacements } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { EIssueSeverity, EValidationIssueCode } from "../../validate";
import { vec2 } from "../../vector";
import { issuePosition } from "./issue-position";

const document = twoPartDocument();
const matrices = resolvePlacements(document);
const base = {
  code: EValidationIssueCode.SELF_INTERSECTION,
  severity: EIssueSeverity.ERROR,
  message: "x",
  partId: "a",
};

describe("issuePosition", () => {
  it("place le point d'un problème dans le document", () => {
    expect(issuePosition(document, matrices, { ...base, point: vec2(1, 2) })).toEqual(vec2(21, 2));
  });

  it("place un problème localisé sur le tracé", () => {
    const issue = { ...base, location: { anchorId: "o0", t: 0.5 } };
    expect(issuePosition(document, matrices, issue)).toEqual(vec2(25, 0));
  });

  it("ignore un problème sans position, ou sur une pièce ou une ancre disparue", () => {
    expect(issuePosition(document, matrices, base)).toBeUndefined();
    expect(issuePosition(document, matrices, { ...base, partId: "z" })).toBeUndefined();
    const lost = { ...base, location: { anchorId: "z", t: 0 } };
    expect(issuePosition(document, matrices, lost)).toBeUndefined();
  });
});
