import { describe, expect, it } from "vitest";

import { EShortcutAction } from "../shortcut-action";
import { DEFAULT_SHORTCUTS } from "./shortcut-bindings";

describe("DEFAULT_SHORTCUTS", () => {
  it("lie chaque action, sans combinaison en double, et reste figé", () => {
    expect(Object.keys(DEFAULT_SHORTCUTS).sort()).toEqual(Object.values(EShortcutAction).sort());
    const combos = Object.values(DEFAULT_SHORTCUTS).flat();
    expect(new Set(combos).size).toBe(combos.length);
    expect(DEFAULT_SHORTCUTS[EShortcutAction.REDO]).toEqual(["mod+shift+z", "mod+y"]);
    expect(Object.isFrozen(DEFAULT_SHORTCUTS)).toBe(true);
  });
});
