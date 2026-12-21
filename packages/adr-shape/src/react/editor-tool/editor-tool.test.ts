import { describe, expect, it } from "vitest";

import { EEditorTool } from "./editor-tool";

describe("EEditorTool", () => {
  it("expose des valeurs stables en kebab-case", () => {
    for (const [key, value] of Object.entries(EEditorTool)) {
      expect(value).toBe(key.toLowerCase().replaceAll("_", "-"));
    }
    expect(Object.values(EEditorTool)).toHaveLength(12);
  });
});
