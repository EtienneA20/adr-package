import { describe, expect, it } from "vitest";

import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { EValidationIssueCode } from "../validation-issue-code";
import { locationIssues } from "./location-issues";

const contour = { outer: square("o", vec2(0, 0), 10), holes: [] };

describe("locationIssues", () => {
  it("accepte des positions valides", () => {
    const range = { name: "r", start: { anchorId: "o0", t: 0 }, end: { anchorId: "o3", t: 0.5 } };
    expect(
      locationIssues(contour, [{ name: "p", location: { anchorId: "o2", t: 0 } }], [range]),
    ).toEqual([]);
  });

  it("signale une extrémité de plage absente", () => {
    const range = { name: "r", start: { anchorId: "o0", t: 0 }, end: { anchorId: "zz", t: 0 } };
    expect(locationIssues(contour, [], [range]).map((issue) => issue.code)).toEqual([
      EValidationIssueCode.UNKNOWN_LOCATION,
    ]);
  });
});
