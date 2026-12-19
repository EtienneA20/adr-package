import { describe, expect, it } from "vitest";

import { parseShortcut } from "./parse-shortcut";

describe("parseShortcut", () => {
  it("analyse les modificateurs et la touche", () => {
    expect(parseShortcut("mod+shift+z")).toEqual({
      key: "z",
      mod: true,
      ctrl: false,
      meta: false,
      shift: true,
      alt: false,
    });
    expect(parseShortcut("ctrl+alt+meta+k")).toMatchObject({
      key: "k",
      ctrl: true,
      alt: true,
      meta: true,
      mod: false,
    });
  });

  it("accepte une touche seule, la casse et les espaces autour", () => {
    expect(parseShortcut(" Escape ")).toMatchObject({ key: "escape", shift: false });
    expect(parseShortcut("F2").key).toBe("f2");
  });

  it("ramène les alias de touches et de modificateurs", () => {
    expect(parseShortcut("space").key).toBe(" ");
    expect(parseShortcut("esc").key).toBe("escape");
    expect(parseShortcut("del").key).toBe("delete");
    expect(parseShortcut("shift+up").key).toBe("arrowup");
    expect(parseShortcut("down").key).toBe("arrowdown");
    expect(parseShortcut("left").key).toBe("arrowleft");
    expect(parseShortcut("right").key).toBe("arrowright");
    expect(parseShortcut("mod+plus").key).toBe("+");
    expect(parseShortcut("cmd+option+control+a")).toMatchObject({
      meta: true,
      alt: true,
      ctrl: true,
    });
  });

  it("lit + comme touche, seul ou en dernier", () => {
    expect(parseShortcut("+")).toMatchObject({ key: "+", mod: false });
    expect(parseShortcut("mod++")).toMatchObject({ key: "+", mod: true });
    expect(parseShortcut("mod+shift++")).toMatchObject({ key: "+", mod: true, shift: true });
  });

  it.each(["", "   ", "mod+", "mod+hyper+z", "super+z"])("refuse « %s »", (combo) => {
    expect(() => parseShortcut(combo)).toThrow(RangeError);
  });

  it("nomme le modificateur inconnu dans le message", () => {
    expect(() => parseShortcut("hyper+z")).toThrow("modificateur inconnu « hyper »");
  });
});
