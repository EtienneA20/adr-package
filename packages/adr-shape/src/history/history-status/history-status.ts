import type { IHistory } from "../history-entry";

/**
 * Indique si une entrée peut être annulée (pour activer le bouton « Annuler »).
 *
 * @param history - Historique.
 * @returns `true` si `past` n'est pas vide.
 * @example
 * ```ts
 * canUndo(state.history); // false juste après createEditorState
 * ```
 * @since 0.1.0
 */
export function canUndo(history: IHistory): boolean {
  return history.past.length > 0;
}

/**
 * Indique si une entrée peut être rétablie (pour activer le bouton « Rétablir »). Toute
 * nouvelle commande vide les entrées rétablissables.
 *
 * @param history - Historique.
 * @returns `true` si `future` n'est pas vide.
 * @example
 * ```ts
 * canRedo(undo(execute(state, command)).history); // true
 * ```
 * @since 0.1.0
 */
export function canRedo(history: IHistory): boolean {
  return history.future.length > 0;
}
