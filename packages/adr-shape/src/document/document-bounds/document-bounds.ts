import { valueOf } from "../../assert";
import { transformPath } from "../../edit";
import { pathBounds, type IBounds } from "../../measure";
import { resolvePlacements } from "../resolve-placements";
import type { IShapeDocument } from "../shape-document";

/**
 * Boîte englobante exacte de toutes les pièces placées (les trous sont dans leur extérieur).
 *
 * @param document - Document.
 * @returns La boîte, ou `undefined` pour un document sans pièce.
 * @throws {@link ShapeError} Voir {@link resolvePlacements}.
 * @example
 * ```ts
 * const bounds = documentBounds(document);
 * if (bounds) zoomToFit(bounds);
 * ```
 * @since 0.1.0
 */
export function documentBounds(document: IShapeDocument): IBounds | undefined {
  const matrices = resolvePlacements(document);
  return document.parts
    .map((part) => pathBounds(transformPath(part.contour.outer, valueOf(matrices, part.id))))
    .reduce<IBounds | undefined>(
      (union, bounds) =>
        union
          ? {
              minX: Math.min(union.minX, bounds.minX),
              minY: Math.min(union.minY, bounds.minY),
              maxX: Math.max(union.maxX, bounds.maxX),
              maxY: Math.max(union.maxY, bounds.maxY),
            }
          : bounds,
      undefined,
    );
}
