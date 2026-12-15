import { useContext } from "react";

import { EShapeErrorCode, ShapeError } from "../../errors";
import { ShapeEditorContext } from "../shape-editor-context";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Store de l'éditeur le plus proche : pour lire l'état à la demande (gestionnaire
 * d'événement) ou appeler ses actions sans s'abonner aux changements.
 *
 * @returns Le store.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const store = useShapeEditorStore();
 * const onSave = () => save(store.getState().editor.document);
 * ```
 * @since 0.1.0
 */
export function useShapeEditorStore(): IShapeEditorStore {
  const store = useContext(ShapeEditorContext);
  if (!store) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "Les hooks de l'éditeur doivent être appelés sous un ShapeEditorProvider.",
    );
  }
  return store;
}
