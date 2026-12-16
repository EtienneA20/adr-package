import { MeshStandardMaterial } from "three";
import { describe, expect, it } from "vitest";

import { EMeshGroupKind } from "../../mesh-data";
import { createPreviewMaterials } from "./preview-materials";

describe("createPreviewMaterials", () => {
  it("crée un matériau mat par nature de zone, couleurs remplaçables", () => {
    const materials = createPreviewMaterials({ profile: "#ff0000" });
    expect(Object.keys(materials).sort()).toEqual(Object.values(EMeshGroupKind).sort());
    for (const [kind, material] of Object.entries(materials)) {
      expect(material).toBeInstanceOf(MeshStandardMaterial);
      expect(material.name).toBe(kind);
      expect(material.metalness).toBe(0);
    }
    expect(materials.profile.color.getHexString()).toBe("ff0000");
    expect(materials.top.color.getHexString()).not.toBe("ff0000");
  });
});
