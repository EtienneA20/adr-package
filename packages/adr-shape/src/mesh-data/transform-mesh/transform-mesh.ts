import { itemAt } from "../../assert";
import { applyToPoint, invertMatrix, isMirroring, type IMatrix2D } from "../../transform";
import type { IMeshData } from "../mesh-data";

/**
 * Applique la transformation d'une normale (inverse transposée de la partie linéaire), puis
 * la renormalise.
 *
 * @param inverse - Matrice inverse de la transformation.
 * @param x - Composante x.
 * @param y - Composante y.
 * @param z - Composante z (inchangée par une transformation du plan).
 * @returns La normale transformée, unitaire.
 */
function transformNormal(inverse: IMatrix2D, x: number, y: number, z: number): number[] {
  const nx = inverse.a * x + inverse.b * y;
  const ny = inverse.c * x + inverse.d * y;
  const length = Math.hypot(nx, ny, z);
  return [nx / length, ny / length, z / length];
}

/**
 * Applique une transformation du plan (placement d'une pièce) à un maillage : positions et
 * normales en x, y ; z et coordonnées de texture inchangés. Un miroir inverse le sens des
 * triangles, pour que les normales restent sortantes.
 *
 * @param mesh - Maillage, dans le repère local de la pièce.
 * @param matrix - Matrice locale → document, inversible.
 * @returns Le maillage transformé (nouveaux tableaux).
 * @throws {@link ShapeError} `SINGULAR_MATRIX` si la matrice n'est pas inversible.
 * @example
 * ```ts
 * const world = transformMesh(partMesh.mesh, partMesh.matrix);
 * ```
 * @since 0.1.0
 */
export function transformMesh(mesh: IMeshData, matrix: IMatrix2D): IMeshData {
  const inverse = invertMatrix(matrix);
  const positions = new Float32Array(mesh.positions.length);
  const normals = new Float32Array(mesh.normals.length);
  for (let offset = 0; offset < positions.length; offset += 3) {
    const point = applyToPoint(matrix, {
      x: itemAt(mesh.positions, offset),
      y: itemAt(mesh.positions, offset + 1),
    });
    positions.set([point.x, point.y, itemAt(mesh.positions, offset + 2)], offset);
    normals.set(
      transformNormal(
        inverse,
        itemAt(mesh.normals, offset),
        itemAt(mesh.normals, offset + 1),
        itemAt(mesh.normals, offset + 2),
      ),
      offset,
    );
  }
  const indices = Uint32Array.from(mesh.indices);
  if (isMirroring(matrix)) {
    for (let corner = 0; corner < indices.length; corner += 3) {
      indices.set([itemAt(mesh.indices, corner + 2), itemAt(mesh.indices, corner + 1)], corner + 1);
    }
  }
  return { positions, normals, uvs: Float32Array.from(mesh.uvs), indices, groups: mesh.groups };
}
