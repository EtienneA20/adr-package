import type { IShapeDocument } from "../../document";
import { createHistory, type IHistoryOptions } from "../create-history";
import type { IEditorState } from "../editor-state";

/**
 * Crée l'état d'un éditeur : le document, avec un historique vide.
 *
 * @param document - Document de départ.
 * @param options - Nombre maximal d'entrées annulables (voir `createHistory`).
 * @returns L'état.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la limite n'est pas un entier ≥ 1.
 * @example
 * ```ts
 * let state = createEditorState(createDocument({ parts: [plate] }));
 * ```
 * @since 0.1.0
 */
export function createEditorState(
  document: IShapeDocument,
  options: IHistoryOptions = {},
): IEditorState {
  return { document, history: createHistory(options) };
}
