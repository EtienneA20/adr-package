import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "./command-type";

describe("EShapeCommandType", () => {
  it("expose des valeurs stables en kebab-case", () => {
    expect(Object.values(EShapeCommandType)).toHaveLength(31);
    for (const [key, value] of Object.entries(EShapeCommandType)) {
      expect(value).toBe(key.toLowerCase().replaceAll("_", "-"));
    }
  });
});
