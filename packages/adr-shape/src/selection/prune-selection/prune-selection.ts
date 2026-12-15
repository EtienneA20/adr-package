import type { IShapeDocument } from "../../document";
import { findPathOfAnchor } from "../../path";
import { ESelectionKind } from "../selection-kind";
import type { Selection, SelectionItem } from "../selection-model";

/**
 * L'élément existe-t-il encore dans le document ? Les tracés d'une pièce sont fermés : le
 * segment qui part d'une ancre existe dès que l'ancre existe.
 *
 * @param document - Document.
 * @param item - Élément.
 * @returns `true` si sa pièce (et son ancre) existent.
 */
function exists(document: IShapeDocument, item: SelectionItem): boolean {
  const part = document.parts.find(({ id }) => id === item.partId);
  if (!part) return false;
  return item.kind === ESelectionKind.PART || !!findPathOfAnchor(part.contour, item.anchorId);
}

/**
 * Retire de la sélection ce qui n'existe plus (après annuler, suppression d'une pièce ou d'une
 * ancre, remplacement du document).
 *
 * @param document - Document courant.
 * @param selection - Sélection.
 * @returns La sélection nettoyée ; la même liste si rien n'a disparu.
 * @example
 * ```ts
 * state = undo(state);
 * selection = pruneSelection(state.document, selection);
 * ```
 * @since 0.1.0
 */
export function pruneSelection(document: IShapeDocument, selection: Selection): Selection {
  const pruned = selection.filter((item) => exists(document, item));
  return pruned.length === selection.length ? selection : pruned;
}
