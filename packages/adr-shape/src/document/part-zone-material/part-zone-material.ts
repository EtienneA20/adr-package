import type { ESurfaceZone, IMaterial } from "../../material";
import type { IPart } from "../part";
import type { IShapeDocument } from "../shape-document";

/**
 * Matériau d'une zone de la surface d'une pièce : celui de la zone (`zoneMaterials`) s'il
 * existe, sinon celui de la pièce (`materialId`). Pour la zone `PATTERN`, passer plutôt par le
 * motif (`pattern.materialId`, puis la zone recouverte). À utiliser par un moteur de rendu pour
 * choisir le matériau de chaque groupe du maillage.
 *
 * @param document - Document, qui contient les matériaux.
 * @param part - Pièce.
 * @param zone - Zone.
 * @returns Le matériau, ou `undefined` si la pièce n'en désigne aucun pour cette zone ou si le
 * matériau désigné est absent du document (`validateDocument` le signale).
 * @example
 * ```ts
 * const sideMaterial = partZoneMaterial(document, part, ESurfaceZone.SIDE);
 * ```
 * @since 0.1.0
 */
export function partZoneMaterial(
  document: IShapeDocument,
  part: IPart,
  zone: ESurfaceZone,
): IMaterial | undefined {
  const appearance = part.appearance;
  const materialId = appearance?.zoneMaterials[zone] ?? appearance?.materialId;
  return materialId === undefined
    ? undefined
    : document.materials.find((material) => material.id === materialId);
}
