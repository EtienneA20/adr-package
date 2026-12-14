import { describe, expect, it } from "vitest";

import { EValidationIssueCode } from "./validation-issue-code";

describe("EValidationIssueCode", () => {
  it("expose des valeurs stables en kebab-case", () => {
    expect(Object.values(EValidationIssueCode)).toHaveLength(13);
    for (const [key, value] of Object.entries(EValidationIssueCode)) {
      expect(value).toBe(key.toLowerCase().replaceAll("_", "-"));
    }
  });
});
