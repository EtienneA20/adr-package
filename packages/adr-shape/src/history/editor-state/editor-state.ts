import type { IShapeDocument } from "../../document";
import type { IHistory } from "../history-entry";

/**
 * État d'un éditeur : le document courant et son historique, que `execute`, `undo` et `redo`
 * font évoluer ensemble.
 *
 * @example
 * ```ts
 * let state: IEditorState = createEditorState(createDocument());
 * state = execute(state, command);
 * ```
 * @since 0.1.0
 */
export interface IEditorState {
  /** Document courant. */
  readonly document: IShapeDocument;
  /** Historique des gestes appliqués au document. */
  readonly history: IHistory;
}
