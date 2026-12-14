import { useCallback } from "react";

import {
  EMPTY_SELECTION,
  type Selection,
  type SelectionItem,
  toggleSelection,
} from "../../selection";
import { selectAllParts } from "../selection-actions";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useSelection}.
 *
 * @example
 * ```tsx
 * const { selection, select }: IUseSelectionResult = useSelection();
 * ```
 * @since 0.1.0
 */
export interface IUseSelectionResult {
  /** Sélection courante. */
  readonly selection: Selection;
  /** Remplace la sélection. */
  readonly setSelection: (selection: Selection) => void;
  /** Sélectionne un élément seul, ou l'ajoute / le retire (`additive`, clic avec Maj). */
  readonly select: (item: SelectionItem, options?: { readonly additive?: boolean }) => void;
  /** Vide la sélection. */
  readonly clear: () => void;
  /** Sélectionne toutes les pièces non verrouillées. */
  readonly selectAll: () => void;
}

/**
 * Sélection de l'éditeur et ses actions (liste des pièces, panneau de propriétés).
 *
 * @returns La sélection et les actions.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { select } = useSelection();
 * <li onClick={(event) => select({ kind: ESelectionKind.PART, partId }, { additive: event.shiftKey })} />;
 * ```
 * @since 0.1.0
 */
export function useSelection(): IUseSelectionResult {
  const store = useShapeEditorStore();
  const selection = useShapeEditor((state) => state.selection);
  const select = useCallback(
    (item: SelectionItem, options: { readonly additive?: boolean } = {}) => {
      const current = store.getState().selection;
      store.setSelection(options.additive ? toggleSelection(current, item) : [item]);
    },
    [store],
  );
  const clear = useCallback(() => {
    store.setSelection(EMPTY_SELECTION);
  }, [store]);
  const selectAll = useCallback(() => {
    selectAllParts(store);
  }, [store]);
  return { selection, setSelection: store.setSelection, select, clear, selectAll };
}
