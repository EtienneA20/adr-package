import { selectionKey } from "../selection-key";
import type { Selection, SelectionItem } from "../selection-model";

/**
 * L'élément est-il dans la sélection ?
 *
 * @param selection - Sélection.
 * @param item - Élément cherché.
 * @returns `true` si un élément équivalent est sélectionné.
 * @example
 * ```ts
 * const highlighted = isSelected(selection, { kind: ESelectionKind.PART, partId: part.id });
 * ```
 * @since 0.1.0
 */
export function isSelected(selection: Selection, item: SelectionItem): boolean {
  const key = selectionKey(item);
  return selection.some((candidate) => selectionKey(candidate) === key);
}
