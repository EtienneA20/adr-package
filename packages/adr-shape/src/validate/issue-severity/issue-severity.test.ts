import { describe, expect, it } from "vitest";

import { EIssueSeverity } from "./issue-severity";

describe("EIssueSeverity", () => {
  it("expose des valeurs stables", () => {
    expect(EIssueSeverity).toEqual({ ERROR: "error", WARNING: "warning" });
  });
});
