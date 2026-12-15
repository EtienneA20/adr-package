import { BufferAttribute, BufferGeometry } from "three";

import type { IMeshData } from "../../mesh-data";

/**
 * Convertit un maillage en `BufferGeometry` de three.js : positions, normales, coordonnées de
 * texture (`uv`), indices, et un groupe par zone (`materialIndex` = rang de la zone dans
 * `mesh.groups`), pour un matériau par zone. Les tableaux typés sont repris sans copie.
 *
 * À utiliser pour afficher une pièce avec three.js ; `createDocumentObject` le fait pour tout
 * un document.
 *
 * @param mesh - Maillage (mm, z vers le haut).
 * @returns La géométrie (à libérer par `dispose()` quand elle ne sert plus).
 * @example
 * ```ts
 * const geometry = toBufferGeometry(meshPart(part));
 * const object = new Mesh(geometry, Object.values(createPreviewMaterials()));
 * ```
 * @since 0.1.0
 */
export function toBufferGeometry(mesh: IMeshData): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(mesh.positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(mesh.normals, 3));
  geometry.setAttribute("uv", new BufferAttribute(mesh.uvs, 2));
  geometry.setIndex(new BufferAttribute(mesh.indices, 1));
  mesh.groups.forEach(({ start, count }, index) => {
    geometry.addGroup(start, count, index);
  });
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}
