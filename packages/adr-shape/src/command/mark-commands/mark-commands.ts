import type { IPart } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { CommandHandlers } from "../command-handler";
import { EShapeCommandType } from "../command-type";
import { updatePart } from "../part-update";

/**
 * Remplace le repère de même nom, ou l'ajoute à la fin.
 *
 * @param marks - Repères.
 * @param mark - Repère à poser.
 * @returns Les nouveaux repères.
 */
function upsert<T extends { readonly name: string }>(marks: readonly T[], mark: T): T[] {
  return marks.some(({ name }) => name === mark.name)
    ? marks.map((candidate) => (candidate.name === mark.name ? mark : candidate))
    : [...marks, mark];
}

/**
 * Retire le repère d'un nom.
 *
 * @param marks - Repères.
 * @param name - Nom.
 * @param part - Pièce (pour le message).
 * @param missing - Erreur à lever si le repère est absent.
 * @returns Les repères restants.
 * @throws {@link ShapeError} `missing` si aucun repère ne porte ce nom.
 */
function removeByName<T extends { readonly name: string }>(
  marks: readonly T[],
  name: string,
  part: IPart,
  missing: { readonly code: EShapeErrorCode; readonly label: string },
): T[] {
  if (!marks.some((mark) => mark.name === name)) {
    throw new ShapeError(
      missing.code,
      `La pièce « ${part.name} » n'a pas de ${missing.label} « ${name} ».`,
      { partId: part.id, name },
    );
  }
  return marks.filter((mark) => mark.name !== name);
}

/**
 * Commandes qui posent ou retirent des repères. L'inverse est un instantané de la pièce, pour
 * retrouver aussi l'ordre des repères.
 *
 * @internal
 */
export const markHandlers: Pick<
  CommandHandlers,
  "set-named-point" | "remove-named-point" | "set-edge-range" | "remove-edge-range"
> = {
  [EShapeCommandType.SET_NAMED_POINT]: (document, { partId, point }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      namedPoints: upsert(part.namedPoints, point),
    }));
    return { document: next, inverse: { type: EShapeCommandType.RESTORE_PART, part: previous } };
  },
  [EShapeCommandType.REMOVE_NAMED_POINT]: (document, { partId, name }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      namedPoints: removeByName(part.namedPoints, name, part, {
        code: EShapeErrorCode.NAMED_POINT_NOT_FOUND,
        label: "point nommé",
      }),
    }));
    return { document: next, inverse: { type: EShapeCommandType.RESTORE_PART, part: previous } };
  },
  [EShapeCommandType.SET_EDGE_RANGE]: (document, { partId, range }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      edgeRanges: upsert(part.edgeRanges, range),
    }));
    return { document: next, inverse: { type: EShapeCommandType.RESTORE_PART, part: previous } };
  },
  /**
   * Retire une plage de bord ; l'inverse restaure la pièce.
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   */
  [EShapeCommandType.REMOVE_EDGE_RANGE]: (document, { partId, name }) => {
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      edgeRanges: removeByName(part.edgeRanges, name, part, {
        code: EShapeErrorCode.INVALID_ARGUMENT,
        label: "plage de bord",
      }),
    }));
    return { document: next, inverse: { type: EShapeCommandType.RESTORE_PART, part: previous } };
  },
};
