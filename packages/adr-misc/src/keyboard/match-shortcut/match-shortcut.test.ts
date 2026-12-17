import { describe, expect, it } from "vitest";

import { parseShortcut } from "../parse-shortcut";
import { type IKeyStroke, matchShortcut } from "./match-shortcut";

/**
 * Frappe de test, sans modificateur par défaut.
 *
 * @param key - Touche.
 * @param modifiers - Modificateurs enfoncés.
 * @returns La frappe.
 */
function stroke(key: string, modifiers: Partial<IKeyStroke> = {}): IKeyStroke {
  return { key, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...modifiers };
}

describe("matchShortcut", () => {
  it("reconnaît mod avec Ctrl ou avec Cmd", () => {
    expect(matchShortcut("mod+z", stroke("z", { ctrlKey: true }))).toBe(true);
    expect(matchShortcut("mod+z", stroke("z", { metaKey: true }))).toBe(true);
    expect(matchShortcut("mod+z", stroke("z"))).toBe(false);
  });

  it("refuse Ctrl ou Cmd quand le raccourci n'en demande pas", () => {
    expect(matchShortcut("z", stroke("z", { ctrlKey: true }))).toBe(false);
    expect(matchShortcut("z", stroke("z"))).toBe(true);
  });

  it("distingue ctrl et meta exacts", () => {
    expect(matchShortcut("ctrl+k", stroke("k", { ctrlKey: true }))).toBe(true);
    expect(matchShortcut("ctrl+k", stroke("k", { metaKey: true }))).toBe(false);
    expect(matchShortcut("meta+k", stroke("k", { metaKey: true }))).toBe(true);
    expect(matchShortcut("mod+ctrl+k", stroke("k", { ctrlKey: true }))).toBe(true);
    expect(matchShortcut("mod+ctrl+k", stroke("k", { metaKey: true }))).toBe(false);
    expect(matchShortcut("mod+meta+k", stroke("k", { ctrlKey: true }))).toBe(false);
  });

  it("compare Maj pour les lettres et les touches nommées", () => {
    expect(matchShortcut("mod+shift+z", stroke("Z", { ctrlKey: true, shiftKey: true }))).toBe(true);
    expect(matchShortcut("mod+z", stroke("Z", { ctrlKey: true, shiftKey: true }))).toBe(false);
    expect(matchShortcut("shift+tab", stroke("Tab", { shiftKey: true }))).toBe(true);
    expect(matchShortcut("tab", stroke("Tab", { shiftKey: true }))).toBe(false);
  });

  it("ignore Maj pour les autres caractères", () => {
    expect(matchShortcut("+", stroke("+", { shiftKey: true }))).toBe(true);
    expect(matchShortcut("?", stroke("?"))).toBe(true);
  });

  it("compare Alt", () => {
    expect(matchShortcut("alt+arrowup", stroke("ArrowUp", { altKey: true }))).toBe(true);
    expect(matchShortcut("arrowup", stroke("ArrowUp", { altKey: true }))).toBe(false);
  });

  it("essaie la touche physique quand Alt change le caractère", () => {
    expect(matchShortcut("alt+z", stroke("Ω", { altKey: true, code: "KeyZ" }))).toBe(true);
    expect(matchShortcut("alt+5", stroke("∞", { altKey: true, code: "Digit5" }))).toBe(true);
    expect(matchShortcut("alt+z", stroke("Ω", { altKey: true, code: "Numpad1" }))).toBe(false);
    expect(matchShortcut("alt+z", stroke("Ω", { altKey: true }))).toBe(false);
  });

  it("accepte un raccourci déjà analysé", () => {
    expect(matchShortcut(parseShortcut("escape"), stroke("Escape"))).toBe(true);
  });

  it("lève une RangeError pour un raccourci invalide", () => {
    expect(() => matchShortcut("hyper+z", stroke("z"))).toThrow(RangeError);
  });
});
