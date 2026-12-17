import { describe, expect, it } from "vitest";

import { parseShortcut } from "../parse-shortcut";
import { formatShortcut } from "./format-shortcut";

describe("formatShortcut", () => {
  it("affiche des noms français séparés par +", () => {
    expect(formatShortcut("mod+shift+z")).toBe("Ctrl+Maj+Z");
    expect(formatShortcut("alt+arrowup")).toBe("Alt+↑");
    expect(formatShortcut("ctrl+alt+shift+meta+delete")).toBe("Ctrl+Alt+Maj+Méta+Suppr");
    expect(formatShortcut("f2")).toBe("F2");
  });

  it("nomme les touches spéciales", () => {
    expect(formatShortcut("space")).toBe("Espace");
    expect(formatShortcut("esc")).toBe("Échap");
    expect(formatShortcut("shift+tab")).toBe("Maj+Tab");
    expect(formatShortcut("enter")).toBe("Entrée");
    expect(formatShortcut("backspace")).toBe("Retour arrière");
    expect(formatShortcut("mod++")).toBe("Ctrl++");
  });

  it("affiche les symboles d'un clavier Apple, collés dans l'ordre des menus", () => {
    expect(formatShortcut("mod+shift+z", { apple: true })).toBe("⇧⌘Z");
    expect(formatShortcut("ctrl+alt+shift+meta+k", { apple: true })).toBe("⌃⌥⇧⌘K");
    expect(formatShortcut("escape", { apple: true })).toBe("Échap");
    expect(formatShortcut("mod+ctrl+k", { apple: true })).toBe("⌃⌘K");
    expect(formatShortcut("mod+meta+k")).toBe("Ctrl+Méta+K");
  });

  it("accepte un raccourci déjà analysé", () => {
    expect(formatShortcut(parseShortcut("mod+d"))).toBe("Ctrl+D");
  });

  it("lève une RangeError pour un raccourci invalide", () => {
    expect(() => formatShortcut("hyper+z")).toThrow(RangeError);
  });
});
