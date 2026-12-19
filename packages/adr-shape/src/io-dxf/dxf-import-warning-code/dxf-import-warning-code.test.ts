import { describe, expect, it } from "vitest";

import { EDxfImportWarningCode } from "./dxf-import-warning-code";

describe("EDxfImportWarningCode", () => {
  it("a des valeurs stables, uniques, en kebab-case", () => {
    const values = Object.values(EDxfImportWarningCode);
    expect(values).toHaveLength(7);
    for (const [key, value] of Object.entries(EDxfImportWarningCode)) {
      expect(value).toBe(key.toLowerCase().replaceAll("_", "-"));
    }
  });
});
