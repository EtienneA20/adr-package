import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPart } from "../part";
import type { IShapeDocument } from "../shape-document";

/**
 * Pièce d'un document, par identifiant.
 *
 * @param document - Document.
 * @param partId - Identifiant de la pièce.
 * @returns La pièce.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si aucune pièce ne porte cet identifiant.
 * @example
 * ```ts
 * const blade = findPart(document, selection.partId);
 * ```
 * @since 0.1.0
 */
export function findPart(document: IShapeDocument, partId: string): IPart {
  const part = document.parts.find(({ id }) => id === partId);
  if (!part) {
    throw new ShapeError(
      EShapeErrorCode.PART_NOT_FOUND,
      `Aucune pièce ne porte l'identifiant « ${partId} ».`,
      { partId },
    );
  }
  return part;
}
