import { describe, expect, it } from "vitest";

import { EShortcutAction } from "../shortcut-action";
import { DEFAULT_SHORTCUTS } from "../shortcut-bindings";
import { type IKeyStroke, matchShortcut } from "./match-shortcut";

/**
 * Touche sans modificateur, complétée par `changes`.
 *
 * @param key - Touche.
 * @param changes - Modificateurs.
 * @returns La touche pressée.
 */
function stroke(key: string, changes: Partial<IKeyStroke> = {}): IKeyStroke {
  return { key, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...changes };
}

describe("matchShortcut", () => {
  it("reconnaît mod comme Ctrl ou Cmd, et distingue Maj pour les lettres", () => {
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("z", { ctrlKey: true }))).toBe("undo");
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("z", { metaKey: true }))).toBe("undo");
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("Z", { ctrlKey: true, shiftKey: true }))).toBe(
      EShortcutAction.REDO,
    );
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("z"))).toBeUndefined();
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("v", { altKey: true }))).toBeUndefined();
  });

  it("compare Maj pour les touches nommées mais pas pour les autres caractères", () => {
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("Tab"))).toBe(EShortcutAction.NEXT_ANCHOR);
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("Tab", { shiftKey: true }))).toBe(
      EShortcutAction.PREVIOUS_ANCHOR,
    );
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("+", { shiftKey: true }))).toBe(
      EShortcutAction.ZOOM_IN,
    );
    expect(matchShortcut(DEFAULT_SHORTCUTS, stroke("ArrowUp", { altKey: true }))).toBe(
      EShortcutAction.NUDGE_UP,
    );
  });

  it("accepte « + » comme touche après un modificateur", () => {
    const bindings = { ...DEFAULT_SHORTCUTS, [EShortcutAction.ZOOM_IN]: ["mod++"] };
    expect(matchShortcut(bindings, stroke("+", { ctrlKey: true }))).toBe(EShortcutAction.ZOOM_IN);
    expect(matchShortcut(bindings, stroke("+"))).toBeUndefined();
  });
});
