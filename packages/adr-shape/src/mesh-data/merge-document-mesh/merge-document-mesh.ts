import type { IDocumentMesh, IMeshData, IMeshGroup } from "../mesh-data";
import { transformMesh } from "../transform-mesh";

/**
 * Fusionne les pièces d'un maillage de document en un seul maillage, dans le repère du
 * document : placements appliqués, zones conservées et rattachées à leur pièce (`partId`).
 * Pour un export (STL), une analyse globale ou un rendu en une seule géométrie.
 *
 * @param documentMesh - Maillage du document.
 * @returns Le maillage fusionné ; vide si aucune pièce n'est maillée.
 * @example
 * ```ts
 * const merged = mergeDocumentMesh(meshDocument(document));
 * analyzeMesh(merged).volume;
 * ```
 * @since 0.1.0
 */
export function mergeDocumentMesh(documentMesh: IDocumentMesh): IMeshData {
  const meshes = documentMesh.parts.map(({ partId, mesh, matrix }) => ({
    partId,
    mesh: transformMesh(mesh, matrix),
  }));
  const size = (pick: (mesh: IMeshData) => ArrayLike<number>) =>
    meshes.reduce((total, { mesh }) => total + pick(mesh).length, 0);
  const positions = new Float32Array(size((mesh) => mesh.positions));
  const normals = new Float32Array(size((mesh) => mesh.normals));
  const uvs = new Float32Array(size((mesh) => mesh.uvs));
  const indices = new Uint32Array(size((mesh) => mesh.indices));
  const groups: IMeshGroup[] = [];
  let vertexOffset = 0;
  let indexOffset = 0;
  for (const { partId, mesh } of meshes) {
    positions.set(mesh.positions, vertexOffset * 3);
    normals.set(mesh.normals, vertexOffset * 3);
    uvs.set(mesh.uvs, vertexOffset * 2);
    indices.set(
      mesh.indices.map((index) => index + vertexOffset),
      indexOffset,
    );
    for (const group of mesh.groups) {
      groups.push({ ...group, start: group.start + indexOffset, partId });
    }
    vertexOffset += mesh.positions.length / 3;
    indexOffset += mesh.indices.length;
  }
  return { positions, normals, uvs, indices, groups };
}
