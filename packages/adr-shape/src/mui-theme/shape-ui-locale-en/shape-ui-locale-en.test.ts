import { describe, expect, it } from "vitest";

import { EDITOR_LOCALE_EN } from "../../react";
import { SHAPE_UI_LOCALE_EN } from "./shape-ui-locale-en";

describe("SHAPE_UI_LOCALE_EN", () => {
  it("reprend la locale anglaise de l'éditeur", () => {
    expect(SHAPE_UI_LOCALE_EN.editor).toBe(EDITOR_LOCALE_EN);
    expect(SHAPE_UI_LOCALE_EN.configurator.progress).toBe("Step {index} of {count}");
  });

  it("traduit chaque statut d'étape", () => {
    expect(Object.values(SHAPE_UI_LOCALE_EN.configurator.statuses)).toEqual([
      "To do",
      "Modified",
      "Done",
      "Needs fixing",
    ]);
  });
});
