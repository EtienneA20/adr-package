import { describe, expect, it } from "vitest";

import { DARK_CANVAS_THEME, DEFAULT_CANVAS_THEME } from "./canvas-theme";

describe("DEFAULT_CANVAS_THEME et DARK_CANVAS_THEME", () => {
  it("définissent les mêmes couleurs et tailles, et sont figés", () => {
    expect(Object.keys(DARK_CANVAS_THEME.colors)).toEqual(Object.keys(DEFAULT_CANVAS_THEME.colors));
    expect(DARK_CANVAS_THEME.sizes).toBe(DEFAULT_CANVAS_THEME.sizes);
    expect(DEFAULT_CANVAS_THEME.colors.background).not.toBe(DARK_CANVAS_THEME.colors.background);
    for (const theme of [DEFAULT_CANVAS_THEME, DARK_CANVAS_THEME]) {
      expect(Object.isFrozen(theme)).toBe(true);
      expect(Object.isFrozen(theme.colors)).toBe(true);
      expect(Object.isFrozen(theme.sizes)).toBe(true);
    }
  });
});
