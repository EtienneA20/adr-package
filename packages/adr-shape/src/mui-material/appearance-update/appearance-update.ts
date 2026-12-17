import { type ShapeCommand, EShapeCommandType } from "../../command";
import type { IPart, IShapeDocument } from "../../document";
import { ESurfaceZone, type IMaterial, type IPartAppearance } from "../../material";

/**
 * Cible d'une attribution de matériau : toute la pièce, ou une zone (hors motifs, qui portent
 * leur propre matériau).
 *
 * @internal
 */
export type MaterialTarget = "part" | Exclude<ESurfaceZone, typeof ESurfaceZone.PATTERN>;

/** Zones proposées, dans l'ordre d'affichage. */
export const MATERIAL_ZONES = [
  ESurfaceZone.TOP,
  ESurfaceZone.BOTTOM,
  ESurfaceZone.SIDE,
  ESurfaceZone.PROFILE,
  ESurfaceZone.CAP,
] as const;

/** Apparence vide. */
const EMPTY_APPEARANCE: IPartAppearance = { zoneMaterials: {}, patterns: [] };

/**
 * Matériau désigné pour une cible : celui de la zone, ou celui de la pièce.
 *
 * @param part - Pièce.
 * @param target - Cible.
 * @returns L'identifiant, ou `undefined`.
 * @internal
 */
export function targetMaterialId(part: IPart, target: MaterialTarget): string | undefined {
  const appearance = part.appearance;
  return target === "part" ? appearance?.materialId : appearance?.zoneMaterials[target];
}

/**
 * Apparence d'une pièce avec un matériau attribué (ou retiré) pour une cible.
 *
 * @param part - Pièce.
 * @param target - Cible.
 * @param materialId - Matériau, ou `undefined` pour le retirer.
 * @returns La nouvelle apparence.
 * @internal
 */
export function assignMaterial(
  part: IPart,
  target: MaterialTarget,
  materialId: string | undefined,
): IPartAppearance {
  const appearance = part.appearance ?? EMPTY_APPEARANCE;
  if (target === "part") {
    const { zoneMaterials, patterns } = appearance;
    return materialId === undefined
      ? { zoneMaterials, patterns }
      : { zoneMaterials, patterns, materialId };
  }
  const zones = Object.fromEntries(
    Object.entries(appearance.zoneMaterials).filter(([zone]) => zone !== target),
  );
  return {
    ...appearance,
    zoneMaterials: materialId === undefined ? zones : { ...zones, [target]: materialId },
  };
}

/**
 * Nombre de pièces qui utilisent un matériau (pièce, zone ou motif).
 *
 * @param document - Document.
 * @param materialId - Matériau.
 * @returns Le nombre de pièces.
 * @internal
 */
export function partsUsing(document: IShapeDocument, materialId: string): number {
  return document.parts.filter(({ appearance }) => {
    if (appearance === undefined) return false;
    return (
      appearance.materialId === materialId ||
      Object.values(appearance.zoneMaterials).includes(materialId) ||
      appearance.patterns.some((pattern) => pattern.materialId === materialId)
    );
  }).length;
}

/**
 * Identifiant libre dans le document, dérivé d'un autre (`noyer-2`, `noyer-3`…).
 *
 * @param document - Document.
 * @param base - Identifiant de départ.
 * @returns L'identifiant libre.
 * @internal
 */
export function freeMaterialId(document: IShapeDocument, base: string): string {
  const used = new Set(document.materials.map(({ id }) => id));
  let index = 2;
  while (used.has(`${base}-${String(index)}`)) index += 1;
  return `${base}-${String(index)}`;
}

/**
 * Commande qui attribue un matériau à une cible d'une pièce : il est copié dans le document
 * s'il n'y est pas encore (un matériau déjà présent garde ses réglages, teinte comprise), puis
 * désigné par l'apparence de la pièce. Une seule commande annulable (`BATCH`).
 *
 * @param document - Document.
 * @param part - Pièce.
 * @param target - Cible.
 * @param material - Matériau choisi.
 * @returns La commande.
 * @internal
 */
export function assignCommand(
  document: IShapeDocument,
  part: IPart,
  target: MaterialTarget,
  material: IMaterial,
): ShapeCommand {
  const known = document.materials.some(({ id }) => id === material.id);
  return {
    type: EShapeCommandType.BATCH,
    commands: [
      ...(known ? [] : [{ type: EShapeCommandType.SET_MATERIAL, material } as const]),
      {
        type: EShapeCommandType.SET_PART_APPEARANCE,
        partId: part.id,
        appearance: assignMaterial(part, target, material.id),
      },
    ],
  };
}

/**
 * Commande qui duplique un matériau pour une cible d'une pièce : la copie (identifiant libre,
 * nom donné) entre dans le document et remplace le matériau pour cette cible seulement.
 *
 * @param document - Document.
 * @param part - Pièce.
 * @param target - Cible.
 * @param source - Matériau à copier et nom de la copie.
 * @returns La commande (`BATCH`).
 * @internal
 */
export function duplicateCommand(
  document: IShapeDocument,
  part: IPart,
  target: MaterialTarget,
  source: { readonly material: IMaterial; readonly name: string },
): ShapeCommand {
  const { material, name } = source;
  const copy = { ...material, id: freeMaterialId(document, material.id), name };
  return {
    type: EShapeCommandType.BATCH,
    commands: [
      { type: EShapeCommandType.SET_MATERIAL, material: copy },
      {
        type: EShapeCommandType.SET_PART_APPEARANCE,
        partId: part.id,
        appearance: assignMaterial(part, target, copy.id),
      },
    ],
  };
}
