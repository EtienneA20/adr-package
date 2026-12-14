import { describe, expect, it } from "vitest";

import { fillText } from "./fill-text";

describe("fillText", () => {
  it("remplace chaque variable connue", () => {
    expect(fillText("Étape {index} sur {count}", { index: 2, count: 3 })).toBe("Étape 2 sur 3");
  });

  it("laisse une variable inconnue visible", () => {
    expect(fillText("Supprimer {name}", {})).toBe("Supprimer {name}");
  });
});
