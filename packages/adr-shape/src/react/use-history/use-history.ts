import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useHistory}.
 *
 * @example
 * ```tsx
 * const { canUndo, undo }: IUseHistoryResult = useHistory();
 * ```
 * @since 0.1.0
 */
export interface IUseHistoryResult {
  /** Une entrée peut être annulée. */
  readonly canUndo: boolean;
  /** Une entrée peut être rétablie. */
  readonly canRedo: boolean;
  /** Annule la dernière entrée. */
  readonly undo: () => void;
  /** Rétablit la dernière entrée annulée. */
  readonly redo: () => void;
  /** Libellé de l'entrée qu'`undo` annulerait (infobulle « Annuler Déplacer »). */
  readonly undoLabel?: string;
  /** Libellé de l'entrée que `redo` rétablirait. */
  readonly redoLabel?: string;
}

/**
 * Historique de l'éditeur : état des boutons Annuler / Rétablir et leurs actions.
 *
 * @returns L'état et les actions.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { canUndo, undo, undoLabel } = useHistory();
 * <button type="button" disabled={!canUndo} onClick={undo} title={undoLabel}>Annuler</button>;
 * ```
 * @since 0.1.0
 */
export function useHistory(): IUseHistoryResult {
  const store = useShapeEditorStore();
  const history = useShapeEditor((state) => state.editor.history);
  const undoLabel = history.past.at(-1)?.label;
  const redoLabel = history.future[0]?.label;
  return {
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    undo: store.undo,
    redo: store.redo,
    ...(undoLabel === undefined ? {} : { undoLabel }),
    ...(redoLabel === undefined ? {} : { redoLabel }),
  };
}
