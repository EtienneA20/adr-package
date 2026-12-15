import { describe, expect, it } from "vitest";

import { EDITOR_LOCALE_EN, EDITOR_LOCALE_FR } from "../editor-locale";
import { fillTemplate, historyMessage, selectionMessage } from "./locale-message";

describe("fillTemplate", () => {
  it("remplace les noms connus et laisse les autres", () => {
    expect(fillTemplate("Ancre {rank} : x {x}, {z}", { rank: 3, x: "1 mm" })).toBe(
      "Ancre 3 : x 1 mm, {z}",
    );
  });
});

describe("selectionMessage", () => {
  it("accorde le message au nombre d'éléments", () => {
    expect(selectionMessage(EDITOR_LOCALE_FR, 0)).toBe("Sélection vide");
    expect(selectionMessage(EDITOR_LOCALE_FR, 1)).toBe("1 élément sélectionné");
    expect(selectionMessage(EDITOR_LOCALE_FR, 3)).toBe("3 éléments sélectionnés");
    expect(selectionMessage(EDITOR_LOCALE_EN, 2)).toBe("2 items selected");
  });
});

describe("historyMessage", () => {
  it("annonce l'entrée annulée ou rétablie, avec ou sans libellé", () => {
    expect(historyMessage(EDITOR_LOCALE_FR, "undo", "Déplacer")).toBe("Annulé : Déplacer");
    expect(historyMessage(EDITOR_LOCALE_FR, "undo", undefined)).toBe("Annulé");
    expect(historyMessage(EDITOR_LOCALE_FR, "redo", "Déplacer")).toBe("Rétabli : Déplacer");
    expect(historyMessage(EDITOR_LOCALE_EN, "redo", undefined)).toBe("Redone");
  });
});
