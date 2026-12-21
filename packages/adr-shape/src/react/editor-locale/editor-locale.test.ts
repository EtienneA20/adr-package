import { describe, expect, it } from "vitest";

import { EEditorTool } from "../editor-tool";
import { EDITOR_LOCALE_EN, EDITOR_LOCALE_FR } from "./editor-locale";

describe("EDITOR_LOCALE_FR", () => {
  it("nomme chaque outil et donne les gabarits français", () => {
    expect(Object.keys(EDITOR_LOCALE_FR.tools).sort()).toEqual(Object.values(EEditorTool).sort());
    expect(EDITOR_LOCALE_FR.announce.anchor).toBe("Ancre {rank} : x {x}, y {y}");
    expect(EDITOR_LOCALE_FR.decimalSeparator).toBe(",");
  });
});

describe("EDITOR_LOCALE_EN", () => {
  it("traduit les mêmes clés", () => {
    expect(Object.keys(EDITOR_LOCALE_EN.tools).sort()).toEqual(Object.values(EEditorTool).sort());
    expect(Object.keys(EDITOR_LOCALE_EN.announce)).toEqual(Object.keys(EDITOR_LOCALE_FR.announce));
    expect(Object.keys(EDITOR_LOCALE_EN.hints)).toEqual(Object.keys(EDITOR_LOCALE_FR.hints));
    expect(Object.keys(EDITOR_LOCALE_EN.actions)).toEqual(Object.keys(EDITOR_LOCALE_FR.actions));
  });
});
