import { MeshPhysicalMaterial, NoColorSpace, SRGBColorSpace, Texture, TextureLoader } from "three";
import { describe, expect, it, vi } from "vitest";

import { createMaterial, EMaterialFinish } from "../../material";
import { createTextureCache } from "../texture-cache";
import { toThreeMaterial } from "./to-three-material";

const WALNUT = createMaterial({
  id: "noyer",
  name: "Noyer",
  color: "#6b4a32",
  roughness: 0.4,
  finish: EMaterialFinish.GLOSS,
  maps: {
    color: "noyer.webp",
    normal: "noyer-n.webp",
    roughness: "noyer-r.webp",
    metalness: "noyer-m.webp",
  },
  textureSize: 250,
  textureRotation: Math.PI / 2,
});

describe("toThreeMaterial", () => {
  it("reprend les paramètres effectifs du matériau, vernis de la finition compris", () => {
    const material = toThreeMaterial(
      createMaterial({ id: "laque", name: "Laque", color: "#ff0000", roughness: 0.3 }),
    );
    expect(material).toBeInstanceOf(MeshPhysicalMaterial);
    expect(material.name).toBe("Laque");
    expect(material.userData).toEqual({ materialId: "laque" });
    expect(material.color.getHexString()).toBe("ff0000");
    expect(material.roughness).toBeCloseTo(0.7, 6);
    expect(material.clearcoat).toBe(0);
    expect(material.map).toBeNull();
  });

  it("pose les cartes à l'échelle du mm, la couleur seule en sRGB", () => {
    const urls: string[] = [];
    const textures = createTextureCache({
      load: (url: string) => {
        urls.push(url);
        return new Texture();
      },
    });
    const material = toThreeMaterial(WALNUT, { textures });
    expect(urls).toEqual(["noyer.webp", "noyer-n.webp", "noyer-r.webp", "noyer-m.webp"]);
    expect(material.clearcoat).toBe(1);
    const maps = [material.map, material.normalMap, material.roughnessMap, material.metalnessMap];
    for (const map of maps) {
      expect(map?.repeat.toArray()).toEqual([1 / 250, 1 / 250]);
      expect(map?.rotation).toBe(Math.PI / 2);
    }
    expect(maps.map((map) => map?.colorSpace)).toEqual([
      SRGBColorSpace,
      NoColorSpace,
      NoColorSpace,
      NoColorSpace,
    ]);
  });

  it("ne pose que les cartes fournies", () => {
    const textures = createTextureCache({ load: () => new Texture() });
    const material = toThreeMaterial(createMaterial({ maps: { color: "c.webp" } }), { textures });
    expect(material.map).not.toBeNull();
    expect([material.normalMap, material.roughnessMap, material.metalnessMap]).toEqual([
      null,
      null,
      null,
    ]);
  });

  it("libère ses textures avec lui, et charge sans cache fourni", () => {
    const load = vi.spyOn(TextureLoader.prototype, "load").mockImplementation(() => new Texture());
    const material = toThreeMaterial(createMaterial({ maps: { normal: "n.webp" } }));
    expect(load).toHaveBeenCalledTimes(1);
    load.mockRestore();
    const disposed = vi.fn();
    material.normalMap?.addEventListener("dispose", disposed);
    material.dispose();
    expect(disposed).toHaveBeenCalledTimes(1);
  });
});
