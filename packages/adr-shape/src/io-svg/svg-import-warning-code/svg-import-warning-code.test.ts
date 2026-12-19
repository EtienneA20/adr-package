import { describe, expect, it } from "vitest";

import { ESvgImportWarningCode } from "./svg-import-warning-code";

describe("ESvgImportWarningCode", () => {
  it("a des valeurs stables, uniques, en kebab-case", () => {
    const values = Object.values(ESvgImportWarningCode);
    expect(values).toHaveLength(6);
    expect(new Set(values).size).toBe(values.length);
    for (const value of values) expect(value).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });
});
