import { MeshStandardMaterial, NoColorSpace, SRGBColorSpace, Texture } from "three";
import { describe, expect, it, vi } from "vitest";

import { createTextureCache } from "../texture-cache";
import { ownMaps, placedTexture } from "./material-maps";

const TEXTURES = createTextureCache({ load: () => new Texture() });

describe("placedTexture", () => {
  it("répète la texture tous les `size` mm, tournée et décalée", () => {
    const texture = placedTexture(TEXTURES, "bois.webp", {
      size: 200,
      rotation: 0.5,
      offset: 50,
      colorSpace: SRGBColorSpace,
    });
    expect(texture.repeat.toArray()).toEqual([0.005, 0.005]);
    expect(texture.offset.toArray()).toEqual([-0.25, 0]);
    expect(texture.rotation).toBe(0.5);
    expect(texture.colorSpace).toBe(SRGBColorSpace);
  });
});

describe("ownMaps", () => {
  it("libère avec le matériau les textures qu'il porte à ce moment", () => {
    const material = new MeshStandardMaterial();
    ownMaps(material);
    const [map, normal, replaced] = [new Texture(), new Texture(), new Texture()];
    material.map = map;
    material.normalMap = replaced;
    material.normalMap = normal;
    const disposed = vi.fn();
    for (const texture of [map, normal, replaced]) texture.addEventListener("dispose", disposed);
    material.dispose();
    expect(disposed).toHaveBeenCalledTimes(2);
    expect(normal.colorSpace).toBe(NoColorSpace);
  });
});
