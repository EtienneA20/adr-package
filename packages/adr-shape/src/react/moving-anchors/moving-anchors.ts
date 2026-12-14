import { itemAt } from "../../assert";
import type { IAnchorRef, IShapeDocument } from "../../document";
import { anchorIndex, findPathOfAnchor } from "../../path";
import { ESelectionKind, type Selection, type SelectionItem } from "../../selection";

/**
 * Ancres déplacées par un élément sélectionné : toutes celles d'une pièce, l'ancre d'une ancre
 * ou d'une poignée, les deux extrémités d'un segment.
 *
 * @param document - Document.
 * @param item - Élément sélectionné.
 * @returns Les ancres (aucune si l'élément a disparu).
 */
function itemAnchors(document: IShapeDocument, item: SelectionItem): IAnchorRef[] {
  const part = document.parts.find(({ id }) => id === item.partId);
  if (!part) return [];
  if (item.kind === ESelectionKind.PART) {
    return [part.contour.outer, ...part.contour.holes].flatMap((path) =>
      path.anchors.map((anchor) => ({ partId: part.id, anchorId: anchor.id })),
    );
  }
  if (item.kind !== ESelectionKind.SEGMENT) return [{ partId: part.id, anchorId: item.anchorId }];
  const path = findPathOfAnchor(part.contour, item.anchorId);
  if (!path) return [];
  const next = itemAt(path.anchors, (anchorIndex(path, item.anchorId) + 1) % path.anchors.length);
  return [item.anchorId, next.id].map((anchorId) => ({
    partId: part.id,
    anchorId,
  }));
}

/**
 * Ancres qui bougent avec la sélection : exclues des cibles d'aimantation pour qu'un point
 * déplacé ne s'aimante pas sur lui-même.
 *
 * @param document - Document.
 * @param selection - Sélection.
 * @returns Les ancres.
 * @internal
 */
export function movingAnchors(document: IShapeDocument, selection: Selection): IAnchorRef[] {
  return selection.flatMap((item) => itemAnchors(document, item));
}
