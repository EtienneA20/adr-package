import { dimensionPartIds, type IShapeDocument } from "../../document";
import { stableStringify } from "../../serialize";
import type { IConfiguratorStep } from "../configurator-step";

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/**
 * Hachage FNV-1a 32 bits d'un texte, en hexadécimal. Choisi pour sa simplicité (pur, sans
 * `crypto`, utilisable sous Node et dans un Web Worker) : l'empreinte ne sert qu'à détecter un
 * changement, une collision ne ferait qu'afficher « valide » une étape modifiée.
 *
 * @param text - Texte.
 * @returns Le hachage, 8 caractères hexadécimaux.
 */
function fnv1a(text: string): string {
  let hash = FNV_OFFSET;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/**
 * Partie du document éditée par une étape : `select`, sinon ses pièces et leurs cotes, sinon
 * tout le document.
 *
 * @param step - Étape.
 * @param document - Document.
 * @returns La valeur suivie.
 */
function watched(step: IConfiguratorStep, document: IShapeDocument): unknown {
  if (step.select) return step.select(document);
  if (!step.partIds) return document;
  const ids = new Set(step.partIds);
  return {
    parts: document.parts.filter((part) => ids.has(part.id)),
    dimensions: document.dimensions.filter((dimension) =>
      dimensionPartIds(dimension).some((id) => ids.has(id)),
    ),
  };
}

/**
 * Empreinte de la partie du document éditée par une étape, sérialisée de façon déterministe
 * (arrondie comme `stableStringify`) puis hachée.
 *
 * @param step - Étape.
 * @param document - Document.
 * @returns L'empreinte.
 * @internal
 */
export function stepFingerprint(step: IConfiguratorStep, document: IShapeDocument): string {
  return fnv1a(stableStringify(watched(step, document) ?? null));
}
