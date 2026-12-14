import { applyCommands } from "../../command";
import type { IEditorState } from "../editor-state";

/**
 * Annule l'entrée la plus récente : ses inverses sont appliqués et elle passe dans les
 * entrées rétablissables.
 *
 * @param state - État de l'éditeur.
 * @returns Le nouvel état, ou `state` lui-même s'il n'y a rien à annuler.
 * @throws {@link ShapeError} Toute erreur de `applyCommand`, si l'historique ne correspond pas
 * au document (état modifié hors de `execute`).
 * @example
 * ```ts
 * if (canUndo(state.history)) state = undo(state);
 * ```
 * @since 0.1.0
 */
export function undo(state: IEditorState): IEditorState {
  const { past, future, limit } = state.history;
  const entry = past.at(-1);
  if (!entry) return state;
  return {
    document: applyCommands(state.document, entry.inverses),
    history: { past: past.slice(0, -1), future: [entry, ...future], limit },
  };
}
