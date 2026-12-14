import { describe, expect, it } from "vitest";

import { EDITOR_LOCALE_FR } from "../../react";
import { SHAPE_UI_LOCALE_EN } from "../shape-ui-locale-en";
import { SHAPE_UI_LOCALE_FR } from "./shape-ui-locale-fr";

/**
 * Chemins de toutes les feuilles d'un objet de textes.
 *
 * @param value - Objet de textes.
 * @param prefix - Chemin du parent.
 * @returns Les chemins, triés.
 */
function leafPaths(value: object, prefix = ""): string[] {
  return Object.entries(value)
    .flatMap(([key, child]) =>
      typeof child === "object" && child !== null
        ? leafPaths(child as object, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    )
    .sort();
}

/**
 * Textes vides d'un objet de textes.
 *
 * @param value - Objet de textes.
 * @returns Les chemins des textes vides.
 */
function emptyTexts(value: object): string[] {
  return leafPaths(value).filter((path) => {
    const text = path
      .split(".")
      .reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], value);
    return typeof text !== "string" || text.trim() === "";
  });
}

describe("SHAPE_UI_LOCALE_FR", () => {
  it("reprend la locale française de l'éditeur", () => {
    expect(SHAPE_UI_LOCALE_FR.editor).toBe(EDITOR_LOCALE_FR);
    expect(SHAPE_UI_LOCALE_FR.parts.remove).toBe("Supprimer {name}");
  });

  it("a les mêmes textes que la locale anglaise, aucun vide", () => {
    expect(leafPaths(SHAPE_UI_LOCALE_FR)).toEqual(leafPaths(SHAPE_UI_LOCALE_EN));
    expect(emptyTexts(SHAPE_UI_LOCALE_FR)).toEqual([]);
  });
});
