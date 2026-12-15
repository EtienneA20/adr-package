import { isSelected } from "../is-selected";
import { selectionKey } from "../selection-key";
import type { Selection, SelectionItem } from "../selection-model";

/**
 * Ajoute un élément à la sélection (à la fin), ou le retire s'il y est déjà (clic avec Maj).
 *
 * @param selection - Sélection.
 * @param item - Élément.
 * @returns La nouvelle sélection.
 * @example
 * ```ts
 * setSelection(event.shiftKey ? toggleSelection(selection, hit.item) : [hit.item]);
 * ```
 * @since 0.1.0
 */
export function toggleSelection(selection: Selection, item: SelectionItem): Selection {
  if (!isSelected(selection, item)) return [...selection, item];
  const key = selectionKey(item);
  return selection.filter((candidate) => selectionKey(candidate) !== key);
}
