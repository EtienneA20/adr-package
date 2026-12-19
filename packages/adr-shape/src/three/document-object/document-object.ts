import { Group, Mesh, type Material } from "three";

import type { IDocumentMesh, IMeshGroup } from "../../mesh-data";
import { placementMatrix } from "../placement-matrix";
import { createPreviewMaterials } from "../preview-materials";
import { toBufferGeometry } from "../to-buffer-geometry";

/**
 * Matériaux d'aperçu partagés par toutes les pièces d'un document.
 *
 * @returns Le matériau d'une zone.
 */
function previewMaterialFor(): (group: IMeshGroup) => Material {
  const preview = createPreviewMaterials();
  return (group) => preview[group.kind];
}

/**
 * Options de `createDocumentObject`. Les matériaux d'un document (`createDocumentMaterials`) en sont une.
 *
 * @example
 * ```ts
 * const options: ICreateDocumentObjectOptions = { materialFor: () => new MeshStandardMaterial() };
 * ```
 * @since 0.1.0
 */
export interface ICreateDocumentObjectOptions {
  /** Matériau d'une zone d'une pièce (défaut : matériaux d'aperçu, partagés par toutes les pièces). */
  readonly materialFor?: (group: IMeshGroup, partId: string) => Material;
}

/**
 * Crée l'objet three.js d'un document maillé : un `Mesh` par pièce (nommé d'après `partId`,
 * aussi dans `userData.partId`), placé par la matrice de son placement, avec un matériau par
 * zone. Le groupe racine est tourné pour que le z du document (millimètres) devienne le y de
 * three.js ; les unités restent des millimètres.
 *
 * À utiliser pour afficher un document hors de `ShapeViewer` ; libérer l'objet par
 * `disposeObject` quand il ne sert plus.
 *
 * @param mesh - Maillage du document.
 * @param options - `materialFor` : matériau d'une zone d'une pièce (défaut : matériaux
 * d'aperçu, partagés par toutes les pièces).
 * @returns Le groupe racine.
 * @example
 * ```ts
 * const object = createDocumentObject(meshDocument(document));
 * scene.add(object);
 * ```
 * @since 0.1.0
 */
export function createDocumentObject(
  mesh: IDocumentMesh,
  options: ICreateDocumentObjectOptions = {},
): Group {
  const materialFor = options.materialFor ?? previewMaterialFor();
  const root = new Group();
  root.name = "adr-shape";
  root.rotation.x = -Math.PI / 2;
  for (const partMesh of mesh.parts) {
    const object = new Mesh(
      toBufferGeometry(partMesh.mesh),
      partMesh.mesh.groups.map((group) => materialFor(group, partMesh.partId)),
    );
    object.name = partMesh.partId;
    object.userData = { partId: partMesh.partId };
    object.matrixAutoUpdate = false;
    object.matrix.copy(placementMatrix(partMesh));
    object.castShadow = true;
    object.receiveShadow = true;
    root.add(object);
  }
  return root;
}
