import { createContext } from "react";

import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Contexte du store de l'éditeur, fourni par `ShapeEditorProvider`.
 *
 * @internal
 */
export const ShapeEditorContext = createContext<IShapeEditorStore | undefined>(undefined);
