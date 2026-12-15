import { ESelectionKind } from "../selection-kind";
import type { SelectionItem } from "../selection-model";

/**
 * Clé stable d'un élément sélectionné, égale pour deux éléments équivalents : pour un `Set`,
 * une `Map` ou une clé React.
 *
 * @param item - Élément.
 * @returns La clé.
 * @example
 * ```ts
 * const selected = new Set(selection.map(selectionKey));
 * ```
 * @since 0.1.0
 */
export function selectionKey(item: SelectionItem): string {
  const parts: string[] = [item.kind, item.partId];
  if (item.kind !== ESelectionKind.PART) parts.push(item.anchorId);
  if (item.kind === ESelectionKind.HANDLE) parts.push(item.side);
  return JSON.stringify(parts);
}
