import { type ReactElement, type ReactNode, useState } from "react";

import { createDocument, type IShapeDocument } from "../../document";
import { ShapeEditorContext } from "../shape-editor-context";
import {
  createShapeEditorStore,
  type ICreateShapeEditorStoreOptions,
  type IShapeEditorStore,
} from "../shape-editor-store";

/**
 * Props du composant {@link ShapeEditorProvider}.
 *
 * @example
 * ```tsx
 * const props: IShapeEditorProviderProps = { document, options: { historyLimit: 200 } };
 * ```
 * @since 0.1.0
 */
export interface IShapeEditorProviderProps {
  /** Store créé par l'application (`createShapeEditorStore`) : prioritaire sur `document`. */
  readonly store?: IShapeEditorStore;
  /** Document initial du store créé par le fournisseur (défaut : document vide). */
  readonly document?: IShapeDocument;
  /** Options du store créé par le fournisseur (lues au premier rendu seulement). */
  readonly options?: ICreateShapeEditorStoreOptions;
  /** Hooks de l'éditeur, canevas et barres d'outils. */
  readonly children?: ReactNode;
}

/**
 * Fournit le store de l'éditeur aux hooks (`useShapeEditor`, `useSelection`…) et au canevas.
 * Sans `store`, le fournisseur en crée un au premier rendu à partir de `document` : pour lire
 * ou piloter l'éditeur hors de l'arbre (sauvegarde, tests), créer le store soi-même.
 *
 * @param props - Props du composant, voir {@link IShapeEditorProviderProps}.
 * @returns Le fournisseur de contexte.
 * @example
 * ```tsx
 * <ShapeEditorProvider document={document} options={{ onDocumentChange: save }}>
 *   <ShapeCanvas />
 * </ShapeEditorProvider>
 * ```
 * @since 0.1.0
 */
export function ShapeEditorProvider({
  store,
  document,
  options,
  children,
}: IShapeEditorProviderProps): ReactElement {
  const [own] = useState(
    () => store ?? createShapeEditorStore(document ?? createDocument(), options),
  );
  return <ShapeEditorContext.Provider value={store ?? own}>{children}</ShapeEditorContext.Provider>;
}
