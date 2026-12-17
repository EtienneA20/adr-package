import { describe, expect, expectTypeOf, it } from "vitest";

import type { IKeyStroke } from "../match-shortcut";
import { findShortcut, type ShortcutBindings } from "./find-shortcut";

const BINDINGS: ShortcutBindings<"undo" | "redo" | "delete"> = {
  undo: "mod+z",
  redo: ["mod+shift+z", "mod+y"],
  delete: ["delete", "backspace"],
};

/**
 * Frappe de test.
 *
 * @param key - Touche.
 * @param modifiers - Modificateurs enfoncés.
 * @returns La frappe.
 */
function stroke(key: string, modifiers: Partial<IKeyStroke> = {}): IKeyStroke {
  return { key, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...modifiers };
}

describe("findShortcut", () => {
  it("trouve l'action d'un raccourci seul ou d'une liste", () => {
    expect(findShortcut(BINDINGS, stroke("z", { ctrlKey: true }))).toBe("undo");
    expect(findShortcut(BINDINGS, stroke("Z", { metaKey: true, shiftKey: true }))).toBe("redo");
    expect(findShortcut(BINDINGS, stroke("y", { ctrlKey: true }))).toBe("redo");
    expect(findShortcut(BINDINGS, stroke("Backspace"))).toBe("delete");
  });

  it("renvoie undefined si aucune action ne correspond", () => {
    expect(findShortcut(BINDINGS, stroke("q"))).toBeUndefined();
    const none: ShortcutBindings<string> = {};
    expect(findShortcut(none, stroke("q"))).toBeUndefined();
  });

  it("garde la première action dans l'ordre de la table", () => {
    expect(findShortcut({ first: "escape", second: "escape" }, stroke("Escape"))).toBe("first");
  });

  it("type l'action renvoyée", () => {
    const action = findShortcut(BINDINGS, stroke("q"));
    expectTypeOf(action).toEqualTypeOf<"undo" | "redo" | "delete" | undefined>();
  });

  it("lève une RangeError pour une liaison invalide", () => {
    expect(() => findShortcut({ broken: "hyper+q" }, stroke("q"))).toThrow(RangeError);
  });
});
