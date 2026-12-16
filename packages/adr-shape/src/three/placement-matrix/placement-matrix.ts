import { Matrix4 } from "three";

import type { IPartMesh } from "../../mesh-data";

/**
 * Matrice three.js du placement d'une pièce maillée (repère local → document), z inchangé,
 * éventuellement décalée selon z.
 *
 * À utiliser pour poser la géométrie d'une pièce dans la scène (`object.matrix`), avec
 * `matrixAutoUpdate` à `false`.
 *
 * @param partMesh - Pièce maillée.
 * @param offset - Décalage selon z (mm, 0 par défaut), par exemple pour éclater un assemblage.
 * @returns La matrice.
 * @example
 * ```ts
 * mesh.matrixAutoUpdate = false;
 * mesh.matrix.copy(placementMatrix(partMesh));
 * ```
 * @since 0.1.0
 */
export function placementMatrix(partMesh: IPartMesh, offset = 0): Matrix4 {
  const { a, b, c, d, e, f } = partMesh.matrix;
  return new Matrix4().set(a, c, 0, e, b, d, 0, f, 0, 0, 1, offset, 0, 0, 0, 1);
}
