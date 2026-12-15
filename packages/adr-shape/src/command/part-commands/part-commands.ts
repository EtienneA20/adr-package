import {
  dimensionPartIds,
  findPart,
  type Dimension,
  type IPart,
  type IShapeDocument,
} from "../../document";
import type { PartVolume } from "../../volume";
import type { CommandHandlers } from "../command-handler";
import type { ICommandResult } from "../command-result";
import { EShapeCommandType } from "../command-type";
import { assertIndex, updatePart, withParts } from "../part-update";
import type { ShapeCommand } from "../shape-command";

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
 * Retire une pièce et les cotes qui la visent. L'inverse rajoute la pièce à sa place, puis
 * chaque cote à la sienne (dans l'ordre croissant des positions, pour qu'elles retombent
 * exactement où elles étaient).
 *
 * @param document - Document.
 * @param partId - Identifiant de la pièce.
 * @returns Le résultat de la commande.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si la pièce n'existe pas ; `INVALID_PLACEMENT` si
 * une autre pièce y est ancrée.
 */
function removePart(document: IShapeDocument, partId: string): ICommandResult {
  const part = findPart(document, partId);
  const index = document.parts.indexOf(part);
  const targets = (dimension: Dimension) => dimensionPartIds(dimension).includes(partId);
  const dimensions = document.dimensions.filter((dimension) => !targets(dimension));
  const restore: ShapeCommand[] = document.dimensions.flatMap((dimension, position) =>
    targets(dimension)
      ? [{ type: EShapeCommandType.SET_DIMENSION, dimension, index: position }]
      : [],
  );
  const addPart: ShapeCommand = { type: EShapeCommandType.ADD_PART, part, index };
  return {
    document: withParts({ ...document, dimensions }, without(document.parts, index)),
    inverse:
      restore.length > 0
        ? { type: EShapeCommandType.BATCH, commands: [addPart, ...restore] }
        : addPart,
  };
}

/**
 * Pièce avec un autre volume. Sans volume, le champ disparaît (et non `volume: undefined`) :
 * retirer le volume d'une pièce qui n'en avait pas rend un document identique à l'original.
 *
 * @param part - Pièce.
 * @param volume - Nouveau volume, ou `undefined` pour le retirer.
 * @returns La nouvelle pièce.
 */
function withVolume(part: IPart, volume: PartVolume | undefined): IPart {
  const { id, name, contour, namedPoints, edgeRanges, placement, locked, metadata } = part;
  const plain = { id, name, contour, namedPoints, edgeRanges, placement, locked, metadata };
  return volume === undefined ? plain : { ...plain, volume };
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
  | "set-part-locked"
  | "set-part-volume"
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
  [EShapeCommandType.REMOVE_PART]: (document, { partId }) => removePart(document, partId),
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
  [EShapeCommandType.SET_PART_LOCKED]: (document, { partId, locked }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      locked,
    }));
    return {
      document: next,
      inverse: { type: EShapeCommandType.SET_PART_LOCKED, partId, locked: previous.locked },
    };
  },
  [EShapeCommandType.SET_PART_VOLUME]: (document, { partId, volume }) => {
    const { document: next, previous } = updatePart(document, partId, (part) =>
      withVolume(part, volume),
    );
    return {
      document: next,
      inverse: {
        type: EShapeCommandType.SET_PART_VOLUME,
        partId,
        ...(previous.volume === undefined ? {} : { volume: previous.volume }),
      },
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
