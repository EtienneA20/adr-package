import type { IShapeDocument } from "../../document";
import { transformPath } from "../../edit";
import { type IBounds, pathBounds } from "../../measure";
import { applyToPoint } from "../../transform";
import type { IVec2 } from "../../vector";
import { editableParts } from "../editable-parts";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";

/**
 * Le point est-il dans le rectangle (bords compris) ?
 *
 * @param point - Point.
 * @param rect - Rectangle.
 * @returns `true` s'il y est.
 */
function contains(point: IVec2, rect: IBounds): boolean {
  return (
    point.x >= rect.minX && point.x <= rect.maxX && point.y >= rect.minY && point.y <= rect.maxY
  );
}

/**
 * Sélection au rectangle (glisser sur le fond) : les ancres dans le rectangle, ou les pièces
 * dont la boîte englobante exacte y est entièrement (`kind` = `PART`). Les pièces verrouillées
 * sont ignorées ; l'ordre est celui du document.
 *
 * @param document - Document.
 * @param rect - Rectangle dans le document (mm).
 * @param kind - Type sélectionné (défaut : ancres).
 * @returns La sélection.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @example
 * ```ts
 * setSelection(selectInRect(document, { minX: 0, minY: 0, maxX: 50, maxY: 20 }));
 * ```
 * @since 0.1.0
 */
export function selectInRect(
  document: IShapeDocument,
  rect: IBounds,
  kind: typeof ESelectionKind.ANCHOR | typeof ESelectionKind.PART = ESelectionKind.ANCHOR,
): Selection {
  const parts = editableParts(document).reverse();
  if (kind === ESelectionKind.PART) {
    return parts
      .filter(({ part, matrix }) => {
        const bounds = pathBounds(transformPath(part.contour.outer, matrix));
        return (
          contains({ x: bounds.minX, y: bounds.minY }, rect) &&
          contains({ x: bounds.maxX, y: bounds.maxY }, rect)
        );
      })
      .map(({ part }) => ({ kind: ESelectionKind.PART, partId: part.id }));
  }
  return parts.flatMap(({ part, matrix }) =>
    [part.contour.outer, ...part.contour.holes].flatMap((path) =>
      path.anchors
        .filter((anchor) => contains(applyToPoint(matrix, anchor.position), rect))
        .map((anchor) => ({ kind: ESelectionKind.ANCHOR, partId: part.id, anchorId: anchor.id })),
    ),
  );
}
