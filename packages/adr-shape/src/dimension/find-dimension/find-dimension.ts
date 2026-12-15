import { type Dimension, type IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Cote d'un document, par identifiant.
 *
 * @param document - Document.
 * @param dimensionId - Identifiant de la cote.
 * @returns La cote.
 * @throws {@link ShapeError} `DIMENSION_NOT_FOUND` si aucune cote ne porte cet identifiant.
 * @example
 * ```ts
 * const length = findDimension(document, "longueur");
 * ```
 * @since 0.1.0
 */
export function findDimension(document: IShapeDocument, dimensionId: string): Dimension {
  const dimension = document.dimensions.find(({ id }) => id === dimensionId);
  if (!dimension) {
    throw new ShapeError(
      EShapeErrorCode.DIMENSION_NOT_FOUND,
      `Aucune cote ne porte l'identifiant « ${dimensionId} ».`,
      { dimensionId },
    );
  }
  return dimension;
}
