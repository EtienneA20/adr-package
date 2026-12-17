import type { ColorSpace, MeshStandardMaterial, Texture } from "three";

import type { ITextureCache } from "../texture-cache";

/**
 * Placement d'une texture sur des coordonnées en mm.
 *
 * @internal
 */
export interface ITexturePlacement {
  /** Période de la texture sur les deux axes (mm). */
  readonly size: number;
  /** Rotation (radians). */
  readonly rotation: number;
  /** Décalage le long du premier axe (mm). */
  readonly offset: number;
  /** Espace colorimétrique : sRGB pour une couleur, aucun pour des données. */
  readonly colorSpace: ColorSpace;
}

/**
 * Texture d'une URL posée sur des coordonnées de texture en mm : elle se répète tous les
 * `size` mm, tournée de `rotation`, décalée de `offset` mm.
 *
 * @param textures - Cache de textures.
 * @param url - URL de l'image.
 * @param placement - Placement.
 * @returns La texture, propre à l'appelant.
 * @internal
 */
export function placedTexture(
  textures: ITextureCache,
  url: string,
  placement: ITexturePlacement,
): Texture {
  const texture = textures.load(url);
  const scale = 1 / placement.size;
  texture.repeat.set(scale, scale);
  texture.offset.set(-placement.offset * scale, 0);
  texture.rotation = placement.rotation;
  texture.colorSpace = placement.colorSpace;
  return texture;
}

/**
 * Lie les cartes d'un matériau à sa libération : `dispose()` libère aussi les textures qu'il
 * porte à ce moment (celles de `placedTexture`, qui lui appartiennent). `disposeObject` libère
 * ainsi tout, sans connaître l'origine des textures.
 *
 * @param material - Matériau.
 * @internal
 */
export function ownMaps(material: MeshStandardMaterial): void {
  material.addEventListener("dispose", () => {
    for (const texture of [
      material.map,
      material.normalMap,
      material.roughnessMap,
      material.metalnessMap,
    ]) {
      texture?.dispose();
    }
  });
}
