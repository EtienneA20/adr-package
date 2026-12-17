import { describe, expect, it } from "vitest";

import { dxfLayerName } from "./dxf-layer-name";

describe("dxfLayerName", () => {
  it("retire les accents et remplace les caractères interdits", () => {
    expect(dxfLayerName(" Pièce n°3 : côté/gauche ", true)).toBe("Piece_n_3___cote_gauche");
    expect(dxfLayerName("A-b_$9", true)).toBe("A-b_$9");
  });

  it("limite la longueur à 31 caractères en R12 et 255 en R2000", () => {
    expect(dxfLayerName("x".repeat(300), true)).toHaveLength(31);
    expect(dxfLayerName("x".repeat(300), false)).toHaveLength(255);
  });

  it("donne le calque « 0 » à un nom vide", () => {
    expect(dxfLayerName("  ", false)).toBe("0");
  });
});
