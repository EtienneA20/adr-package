import { EPlacementKind, type IShapeDocument } from "../../document";
import { transformPath } from "../../edit";
import { type IBounds, pathBounds } from "../../measure";
import { applyToPoint } from "../../transform";
import { anchorLookup } from "../anchor-lookup";
import { editableParts } from "../editable-parts";
import { ESelectionKind } from "../selection-kind";
import type { Selection, SelectionItem } from "../selection-model";

/**
 * Élément sélectionné et sa boîte englobante dans le document.
 *
 * @internal
 */
export interface ISelectionBox {
  /** Élément (pièce ou ancre). */
  readonly item: SelectionItem;
  /** Boîte englobante (mm), réduite à un point pour une ancre. */
  readonly bounds: IBounds;
  /** Vrai si l'élément se déplace : ni pièce ancrée, ni ancre verrouillée. */
  readonly movable: boolean;
}

/**
 * Boîtes des pièces sélectionnées, ou des ancres sélectionnées s'il n'y a aucune pièce. Les
 * pièces verrouillées et les éléments disparus sont ignorés.
 *
 * @param document - Document.
 * @param selection - Sélection.
 * @returns Les boîtes, dans l'ordre de la sélection.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @internal
 */
export function selectionBoxes(document: IShapeDocument, selection: Selection): ISelectionBox[] {
  const parts = new Map(editableParts(document).map((editable) => [editable.part.id, editable]));
  const kind = selection.some((item) => item.kind === ESelectionKind.PART)
    ? ESelectionKind.PART
    : ESelectionKind.ANCHOR;
  return selection.flatMap((item): ISelectionBox[] => {
    const editable = parts.get(item.partId);
    if (!editable || item.kind !== kind) return [];
    const { part, matrix } = editable;
    if (item.kind === ESelectionKind.PART) {
      const bounds = pathBounds(transformPath(part.contour.outer, matrix));
      return [{ item, bounds, movable: part.placement.kind === EPlacementKind.FREE }];
    }
    const lookup = anchorLookup(part, item.anchorId);
    if (!lookup) return [];
    const { x, y } = applyToPoint(matrix, lookup.anchor.position);
    const bounds = { minX: x, minY: y, maxX: x, maxY: y };
    return [{ item, bounds, movable: lookup.anchor.locked !== true }];
  });
}

/**
 * Boîte qui contient toutes les autres.
 *
 * @param boxes - Boîtes, au moins une.
 * @returns La boîte englobante.
 * @internal
 */
export function unionBounds(boxes: readonly IBounds[]): IBounds {
  return {
    minX: Math.min(...boxes.map(({ minX }) => minX)),
    minY: Math.min(...boxes.map(({ minY }) => minY)),
    maxX: Math.max(...boxes.map(({ maxX }) => maxX)),
    maxY: Math.max(...boxes.map(({ maxY }) => maxY)),
  };
}
