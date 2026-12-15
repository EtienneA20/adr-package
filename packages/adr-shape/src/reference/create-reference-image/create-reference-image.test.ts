import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { createReferenceImage } from "./create-reference-image";

describe("createReferenceImage", () => {
  it("applique les valeurs par défaut : pixel CSS, demi-opacité, visible, déverrouillé", () => {
    const reference = createReferenceImage(
      "photo.jpg",
      { width: 400, height: 300 },
      {
        createId: () => "r1",
      },
    );
    expect(reference).toEqual({
      id: "r1",
      name: "Image de référence",
      source: "photo.jpg",
      width: 400,
      height: 300,
      position: vec2(0, 0),
      rotation: 0,
      scale: 25.4 / 96,
      opacity: 0.5,
      visible: true,
      locked: false,
    });
  });

  it("reprend les réglages fournis", () => {
    const reference = createReferenceImage(
      "croquis.png",
      { width: 10, height: 20 },
      {
        id: "c",
        name: "Croquis",
        position: vec2(5, 6),
        rotation: 0.2,
        scale: 0.1,
        opacity: 0,
        visible: false,
        locked: true,
      },
    );
    expect(reference).toMatchObject({
      id: "c",
      name: "Croquis",
      scale: 0.1,
      opacity: 0,
      locked: true,
    });
    expect(reference.visible).toBe(false);
  });

  it("produit un identifiant aléatoire sans générateur", () => {
    const a = createReferenceImage("a", { width: 1, height: 1 });
    const b = createReferenceImage("a", { width: 1, height: 1 });
    expect(a.id).not.toBe(b.id);
  });

  it("lève INVALID_ARGUMENT pour une taille, une échelle, une rotation ou une opacité invalides", () => {
    const invalid = [
      [{ width: 0, height: 1 }, {}],
      [{ width: 1, height: -1 }, {}],
      [{ width: 1, height: 1 }, { scale: 0 }],
      [{ width: 1, height: 1 }, { rotation: Number.NaN }],
      [{ width: 1, height: 1 }, { opacity: 1.5 }],
      [{ width: 1, height: 1 }, { opacity: -0.1 }],
    ] as const;
    for (const [size, options] of invalid) {
      expect(() => createReferenceImage("x", size, options)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });
});
