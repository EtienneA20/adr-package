import { findPart } from "../../document";
import type { CommandHandlers } from "../command-handler";
import { EShapeCommandType } from "../command-type";
import { assertIndex, updatePart, withParts } from "../part-update";

/**
 * Copie d'une liste sans l'élément d'un index.
 *
 * @param items - Liste.
 * @param index - Index retiré.
 * @returns La nouvelle liste.
 */
function without<T>(items: readonly T[], index: number): T[] {
  return [...items.slice(0, index), ...items.slice(index + 1)];
}

/**
 * Commandes qui ajoutent, retirent, ordonnent ou modifient des pièces entières. Chaque nouveau
 * document est revalidé (identifiants, ancrages) par `withParts`.
 *
 * @internal
 */
export const partHandlers: Pick<
  CommandHandlers,
  | "add-part"
  | "remove-part"
  | "move-part-in-order"
  | "rename-part"
  | "set-part-metadata"
  | "set-placement"
  | "restore-part"
> = {
  [EShapeCommandType.ADD_PART]: (document, { part, index = document.parts.length }) => {
    assertIndex(index, document.parts.length);
    const parts = [...document.parts.slice(0, index), part, ...document.parts.slice(index)];
    return {
      document: withParts(document, parts),
      inverse: { type: EShapeCommandType.REMOVE_PART, partId: part.id },
    };
  },
  [EShapeCommandType.REMOVE_PART]: (document, { partId }) => {
    const part = findPart(document, partId);
    const index = document.parts.indexOf(part);
    return {
      document: withParts(document, without(document.parts, index)),
      inverse: { type: EShapeCommandType.ADD_PART, part, index },
    };
  },
  [EShapeCommandType.MOVE_PART_IN_ORDER]: (document, { partId, index }) => {
    const part = findPart(document, partId);
    assertIndex(index, document.parts.length - 1);
    const from = document.parts.indexOf(part);
    const rest = without(document.parts, from);
    const parts = [...rest.slice(0, index), part, ...rest.slice(index)];
    return {
      document: { ...document, parts },
      inverse: { type: EShapeCommandType.MOVE_PART_IN_ORDER, partId, index: from },
    };
  },
  [EShapeCommandType.RENAME_PART]: (document, { partId, name }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      name,
    }));
    return {
      document: next,
      inverse: { type: EShapeCommandType.RENAME_PART, partId, name: previous.name },
    };
  },
  [EShapeCommandType.SET_PART_METADATA]: (document, { partId, metadata }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      metadata,
    }));
    return {
      document: next,
      inverse: { type: EShapeCommandType.SET_PART_METADATA, partId, metadata: previous.metadata },
    };
  },
  [EShapeCommandType.SET_PLACEMENT]: (document, { partId, placement }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      placement,
    }));
    return {
      document: next,
      inverse: { type: EShapeCommandType.SET_PLACEMENT, partId, placement: previous.placement },
    };
  },
  /**
   * Remplace une pièce par un instantané ; l'inverse restaure la précédente.
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   */
  [EShapeCommandType.RESTORE_PART]: (document, { part }) => {
    const { document: next, previous } = updatePart(document, part.id, () => part);
    return { document: next, inverse: { type: EShapeCommandType.RESTORE_PART, part: previous } };
  },
};
