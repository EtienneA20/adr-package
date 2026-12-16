import { createDocument, type IReferenceImage } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { CommandHandlers } from "../command-handler";
import { EShapeCommandType } from "../command-type";
import { removeById, upsertById } from "../list-update";

/**
 * Vérifie les grandeurs d'un calque de référence.
 *
 * @param reference - Calque.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la taille ou l'échelle n'est pas
 * strictement positive, ou si l'opacité n'est pas dans [0, 1].
 */
function assertReference(reference: IReferenceImage): void {
  const { width, height, scale, opacity } = reference;
  const positive = [width, height, scale].every((value) => Number.isFinite(value) && value > 0);
  if (!positive || !(opacity >= 0 && opacity <= 1)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Le calque « ${reference.id} » doit avoir une taille et une échelle strictement positives et une opacité de 0 à 1.`,
      { referenceId: reference.id },
    );
  }
}

/**
 * Commandes des cotes et des calques de référence. Un ajout s'annule par une suppression, un
 * remplacement par la valeur précédente, une suppression par un ajout à la même place.
 *
 * @internal
 */
export const annotationHandlers: Pick<
  CommandHandlers,
  "set-dimension" | "remove-dimension" | "set-reference" | "remove-reference"
> = {
  [EShapeCommandType.SET_DIMENSION]: (document, { dimension, index }) => {
    const { items, previous } = upsertById(document.dimensions, dimension, index);
    return {
      document: createDocument({ ...document, dimensions: items }),
      inverse: previous
        ? { type: EShapeCommandType.SET_DIMENSION, dimension: previous }
        : { type: EShapeCommandType.REMOVE_DIMENSION, dimensionId: dimension.id },
    };
  },
  [EShapeCommandType.REMOVE_DIMENSION]: (document, { dimensionId }) => {
    const { items, removed, index } = removeById(
      document.dimensions,
      dimensionId,
      () =>
        new ShapeError(EShapeErrorCode.DIMENSION_NOT_FOUND, `Aucune cote « ${dimensionId} ».`, {
          dimensionId,
        }),
    );
    return {
      document: { ...document, dimensions: items },
      inverse: { type: EShapeCommandType.SET_DIMENSION, dimension: removed, index },
    };
  },
  [EShapeCommandType.SET_REFERENCE]: (document, { reference, index }) => {
    assertReference(reference);
    const { items, previous } = upsertById(document.references, reference, index);
    return {
      document: { ...document, references: items },
      inverse: previous
        ? { type: EShapeCommandType.SET_REFERENCE, reference: previous }
        : { type: EShapeCommandType.REMOVE_REFERENCE, referenceId: reference.id },
    };
  },
  /**
   * Retire un calque ; l'inverse le remet à sa place.
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   */
  [EShapeCommandType.REMOVE_REFERENCE]: (document, { referenceId }) => {
    const { items, removed, index } = removeById(
      document.references,
      referenceId,
      () =>
        new ShapeError(EShapeErrorCode.REFERENCE_NOT_FOUND, `Aucun calque « ${referenceId} ».`, {
          referenceId,
        }),
    );
    return {
      document: { ...document, references: items },
      inverse: { type: EShapeCommandType.SET_REFERENCE, reference: removed, index },
    };
  },
};
