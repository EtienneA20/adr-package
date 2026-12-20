import { describe, expect, it } from "vitest";

import { SHAPE_UI_LOCALE_FR } from "../shape-ui-locale-fr";
import { mergeShapeUiLocale } from "./merge-shape-ui-locale";

describe("mergeShapeUiLocale", () => {
  it("remplace seulement les textes donnés, à toute profondeur", () => {
    const locale = mergeShapeUiLocale(SHAPE_UI_LOCALE_FR, {
      export: { button: "Télécharger" },
      anchor: { kinds: { sharp: "Pointe" } },
      editor: { tools: { pan: "Défilement" } },
    });
    expect(locale.export.button).toBe("Télécharger");
    expect(locale.export.svg).toBe(SHAPE_UI_LOCALE_FR.export.svg);
    expect(locale.anchor.kinds).toEqual({ ...SHAPE_UI_LOCALE_FR.anchor.kinds, sharp: "Pointe" });
    expect(locale.editor.tools.pan).toBe("Défilement");
    expect(locale.editor.announce).toBe(SHAPE_UI_LOCALE_FR.editor.announce);
  });

  it("ne modifie pas la locale de départ et ignore les valeurs absentes", () => {
    const locale = mergeShapeUiLocale(SHAPE_UI_LOCALE_FR, { parts: { title: undefined } });
    expect(locale).not.toBe(SHAPE_UI_LOCALE_FR);
    expect(locale.parts.title).toBe("Pièces");
    expect(SHAPE_UI_LOCALE_FR.export.button).toBe("Exporter");
  });

  it("remplace une liste en entier", () => {
    const gestures = [["Deux doigts", "Zoomer"]] as const;
    expect(mergeShapeUiLocale(SHAPE_UI_LOCALE_FR, { help: { gestures } }).help.gestures).toBe(
      gestures,
    );
  });
});
