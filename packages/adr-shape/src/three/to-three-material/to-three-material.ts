import { MeshPhysicalMaterial, NoColorSpace, SRGBColorSpace } from "three";

import { type IMaterial, type IResolvedMaterial, resolveMaterial } from "../../material";
import { ownMaps, placedTexture } from "../material-maps";
import { createTextureCache, type ITextureCache } from "../texture-cache";

/**
 * Pose les cartes d'un matériau résolu : couleur en sRGB, les autres comme données.
 *
 * @param target - Matériau three.js.
 * @param resolved - Matériau résolu.
 * @param textures - Cache de textures.
 */
function assignMaps(
  target: MeshPhysicalMaterial,
  resolved: IResolvedMaterial,
  textures: ITextureCache,
): void {
  const { maps, textureSize: size, textureRotation: rotation } = resolved;
  const place = (url: string, colorSpace: typeof SRGBColorSpace | typeof NoColorSpace) =>
    placedTexture(textures, url, { size, rotation, offset: 0, colorSpace });
  if (maps.color !== undefined) target.map = place(maps.color, SRGBColorSpace);
  if (maps.normal !== undefined) target.normalMap = place(maps.normal, NoColorSpace);
  if (maps.roughness !== undefined) target.roughnessMap = place(maps.roughness, NoColorSpace);
  if (maps.metalness !== undefined) target.metalnessMap = place(maps.metalness, NoColorSpace);
}

/**
 * Crée le `MeshPhysicalMaterial` d'un matériau, à partir de ses paramètres effectifs
 * (`resolveMaterial` : couleur teintée, rugosité, vernis de la finition en `clearcoat`). Les
 * cartes se répètent tous les `textureSize` mm, tournées de `textureRotation` : les coordonnées
 * de texture du maillage étant en mm, la texture garde son échelle réelle. Rugosité et
 * métallicité sont lues dans les canaux vert et bleu de leurs cartes (convention glTF).
 *
 * À utiliser pour rendre un matériau avec three.js seul ; `createDocumentMaterials` s'en sert
 * pour un document entier. `dispose()` libère aussi les textures du matériau (pas les images
 * du cache).
 *
 * @param material - Matériau.
 * @param options - `textures` : cache partagé ; sans lui, un cache propre à l'appel charge les
 * images (dans un navigateur).
 * @returns Le matériau three.js, nommé comme le matériau, son identifiant dans
 * `userData.materialId`.
 * @example
 * ```ts
 * const textures = createTextureCache();
 * const material = toThreeMaterial(walnut, { textures });
 * const object = new Mesh(geometry, material);
 * ```
 * @since 0.1.0
 */
export function toThreeMaterial(
  material: IMaterial,
  options: { readonly textures?: ITextureCache } = {},
): MeshPhysicalMaterial {
  const resolved = resolveMaterial(material);
  const result = new MeshPhysicalMaterial({
    name: material.name,
    color: resolved.color,
    roughness: resolved.roughness,
    metalness: resolved.metalness,
    clearcoat: resolved.clearcoat,
    clearcoatRoughness: resolved.clearcoatRoughness,
  });
  result.userData = { materialId: material.id };
  const { maps } = resolved;
  const textured = [maps.color, maps.normal, maps.roughness, maps.metalness].some(
    (url) => url !== undefined,
  );
  if (textured) assignMaps(result, resolved, options.textures ?? createTextureCache());
  ownMaps(result);
  return result;
}
