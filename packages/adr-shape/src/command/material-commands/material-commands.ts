import { createDocument, type IPart, type IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { createMaterial, createSurfacePattern, type IPartAppearance } from "../../material";
import type { CommandHandlers } from "../command-handler";
import { EShapeCommandType } from "../command-type";
import { removeById, upsertById } from "../list-update";
import { updatePart, withAppearance } from "../part-update";

/**
 * Indique si une pièce désigne un matériau (par défaut, par zone ou par un motif).
 *
 * @param part - Pièce.
 * @param materialId - Identifiant du matériau.
 * @returns `true` si elle l'utilise.
 */
function usesMaterial(part: IPart, materialId: string): boolean {
  const appearance = part.appearance;
  if (appearance === undefined) return false;
  return (
    appearance.materialId === materialId ||
    Object.values(appearance.zoneMaterials).includes(materialId) ||
    appearance.patterns.some((pattern) => pattern.materialId === materialId)
  );
}

/**
 * Vérifie les motifs d'une apparence : valeurs (`createSurfacePattern`) et identifiants uniques.
 *
 * @param appearance - Apparence.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour un motif invalide ; `DUPLICATE_ID` pour
 * deux motifs de même identifiant.
 */
function assertPatterns(appearance: IPartAppearance): void {
  const ids = new Set<string>();
  for (const pattern of appearance.patterns) {
    createSurfacePattern(pattern);
    if (ids.has(pattern.id)) {
      throw new ShapeError(EShapeErrorCode.DUPLICATE_ID, `Motif « ${pattern.id} » répété.`, {
        id: pattern.id,
      });
    }
    ids.add(pattern.id);
  }
}

/**
 * Document avec d'autres matériaux, revalidé par `createDocument`.
 *
 * @param document - Document.
 * @param materials - Matériaux.
 * @returns Le nouveau document.
 */
function withMaterials(
  document: IShapeDocument,
  materials: IShapeDocument["materials"],
): IShapeDocument {
  return createDocument({ ...document, materials });
}

/**
 * Commandes des matériaux et de l'apparence des pièces. Un ajout s'annule par une suppression,
 * un remplacement par la valeur précédente, une suppression par un ajout à la même place.
 * Les références vers des matériaux absents ne lèvent pas : `validateDocument` les signale.
 *
 * @internal
 */
export const materialHandlers: Pick<
  CommandHandlers,
  "set-material" | "remove-material" | "set-part-appearance"
> = {
  [EShapeCommandType.SET_MATERIAL]: (document, { material, index }) => {
    createMaterial(material);
    const { items, previous } = upsertById(document.materials, material, index);
    return {
      document: withMaterials(document, items),
      inverse: previous
        ? { type: EShapeCommandType.SET_MATERIAL, material: previous }
        : { type: EShapeCommandType.REMOVE_MATERIAL, materialId: material.id },
    };
  },
  [EShapeCommandType.REMOVE_MATERIAL]: (document, { materialId }) => {
    const user = document.parts.find((part) => usesMaterial(part, materialId));
    if (user !== undefined) {
      throw new ShapeError(
        EShapeErrorCode.MATERIAL_IN_USE,
        `Le matériau « ${materialId} » est utilisé par la pièce « ${user.name} ».`,
        { materialId, partId: user.id },
      );
    }
    const { items, removed, index } = removeById(
      document.materials,
      materialId,
      () =>
        new ShapeError(EShapeErrorCode.MATERIAL_NOT_FOUND, `Aucun matériau « ${materialId} ».`, {
          materialId,
        }),
    );
    return {
      document: withMaterials(document, items),
      inverse: { type: EShapeCommandType.SET_MATERIAL, material: removed, index },
    };
  },
  /**
   * Remplace l'apparence d'une pièce ; l'inverse rend la précédente (ou la retire).
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   * @throws {@link ShapeError} `INVALID_ARGUMENT` pour un motif invalide, `DUPLICATE_ID` pour
   * deux motifs de même identifiant, `PART_NOT_FOUND` pour une pièce absente.
   */
  [EShapeCommandType.SET_PART_APPEARANCE]: (document, { partId, appearance }) => {
    if (appearance !== undefined) assertPatterns(appearance);
    const { document: next, previous } = updatePart(document, partId, (part) =>
      withAppearance(part, appearance),
    );
    return {
      document: next,
      inverse: {
        type: EShapeCommandType.SET_PART_APPEARANCE,
        partId,
        ...(previous.appearance === undefined ? {} : { appearance: previous.appearance }),
      },
    };
  },
};
