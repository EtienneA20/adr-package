import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf } from "../../test-utils";
import { EMaterialFinish } from "../material-finish";
import { createMaterial } from "./create-material";

describe("createMaterial", () => {
  it("donne des valeurs par défaut neutres", () => {
    const material = createMaterial({ createId: () => "m1" });
    expect(material).toEqual({
      id: "m1",
      name: "Matériau",
      color: "#9a958c",
      maps: {},
      roughness: 0.6,
      metalness: 0,
      finish: EMaterialFinish.MATTE,
      textureSize: 100,
      textureRotation: 0,
      metadata: {},
    });
  });

  it("tire un identifiant unique sans identifiant ni générateur", () => {
    expect(createMaterial().id).not.toBe(createMaterial().id);
  });

  it("garde les valeurs fournies, teinte comprise", () => {
    const options = {
      id: "noyer",
      name: "Noyer",
      color: "#6B4A32",
      maps: { color: "noyer.webp" },
      roughness: 0.4,
      metalness: 0.1,
      tint: { color: "#000", intensity: 0.3 },
      finish: EMaterialFinish.GLOSS,
      textureSize: 300,
      textureRotation: Math.PI / 2,
      metadata: { essence: "noyer" },
    };
    expect(createMaterial(options)).toEqual(options);
  });

  it("revérifie un matériau existant sans le changer", () => {
    const material = createMaterial({ id: "a", tint: { color: "#123", intensity: 1 } });
    expect(createMaterial(material)).toEqual(material);
  });

  it.each([
    [{ color: "red" }, "color"],
    [{ roughness: 1.5 }, "roughness"],
    [{ metalness: -0.1 }, "metalness"],
    [{ metalness: Number.NaN }, "metalness"],
    [{ textureSize: 0 }, "textureSize"],
    [{ textureRotation: Number.POSITIVE_INFINITY }, "textureRotation"],
    [{ tint: { color: "#12", intensity: 0.5 } }, "tint.color"],
    [{ tint: { color: "#123", intensity: 2 } }, "tint.intensity"],
  ])("refuse une valeur invalide (%o)", (options, name) => {
    expect(shapeErrorOf(() => createMaterial({ id: "m", ...options }))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      details: { name },
    });
  });
});
