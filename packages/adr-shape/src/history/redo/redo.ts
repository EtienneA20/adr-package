import { applyCommands } from "../../command";
import { closeGroup } from "../close-group";
import type { IEditorState } from "../editor-state";

/**
 * Rétablit la dernière entrée annulée : ses commandes sont rejouées et elle redevient
 * annulable.
 *
 * @param state - État de l'éditeur.
 * @returns Le nouvel état, ou `state` lui-même s'il n'y a rien à rétablir.
 * @throws {@link ShapeError} Toute erreur de `applyCommand`, si l'historique ne correspond pas
 * au document (état modifié hors de `execute`).
 * @example
 * ```ts
 * if (canRedo(state.history)) state = redo(state);
 * ```
 * @since 0.1.0
 */
export function redo(state: IEditorState): IEditorState {
  const [entry, ...future] = state.history.future;
  if (!entry) return state;
  const { past, limit } = closeGroup(state.history);
  return {
    document: applyCommands(state.document, entry.commands),
    history: { past: [...past, entry], future, limit },
  };
}
