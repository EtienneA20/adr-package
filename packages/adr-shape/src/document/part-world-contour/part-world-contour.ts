import { valueOf } from "../../assert";
import { transformContour } from "../../edit";
import type { IContour } from "../../path";
import { findPart } from "../find-part";
import { resolvePlacements } from "../resolve-placements";
import type { IShapeDocument } from "../shape-document";

/**
 * Contour d'une pièce dans le repère du document (placement appliqué, orientation rétablie
 * si la pièce est retournée).
 *
 * @param document - Document.
 * @param partId - Identifiant de la pièce.
 * @returns Le contour placé.
 * @throws {@link ShapeError} `PART_NOT_FOUND` si la pièce n'existe pas ; voir aussi
 * {@link resolvePlacements}.
 * @example
 * ```ts
 * const placed = partWorldContour(document, handle.id);
 * ```
 * @since 0.1.0
 */
export function partWorldContour(document: IShapeDocument, partId: string): IContour {
  const part = findPart(document, partId);
  return transformContour(part.contour, valueOf(resolvePlacements(document), part.id));
}
