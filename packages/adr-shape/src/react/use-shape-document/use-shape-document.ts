import { useCallback } from "react";

import type { ShapeCommand } from "../../command";
import { findPart, type IPart, type IShapeDocument } from "../../document";
import type { IExecuteOptions } from "../../history";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useShapeDocument}.
 *
 * @example
 * ```tsx
 * const { document, execute }: IUseShapeDocumentResult = useShapeDocument();
 * ```
 * @since 0.1.0
 */
export interface IUseShapeDocumentResult {
  /** Document courant. */
  readonly document: IShapeDocument;
  /** Applique une commande (voir `IShapeEditorStore.execute`). */
  readonly execute: (command: ShapeCommand, options?: IExecuteOptions) => void;
  /** Pièce du document courant, par identifiant (lève `PART_NOT_FOUND`). */
  readonly findPart: (partId: string) => IPart;
}

/**
 * Document courant de l'éditeur et application de commandes.
 *
 * @returns Le document, `execute` et `findPart`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { document, execute } = useShapeDocument();
 * execute({ type: EShapeCommandType.RENAME_PART, partId, name: "Lame" });
 * ```
 * @since 0.1.0
 */
export function useShapeDocument(): IUseShapeDocumentResult {
  const store = useShapeEditorStore();
  const document = useShapeEditor((state) => state.editor.document);
  const findInDocument = useCallback((partId: string) => findPart(document, partId), [document]);
  return { document, execute: store.execute, findPart: findInDocument };
}
