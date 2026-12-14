import { render, type RenderResult } from "@testing-library/react";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import type { ReactElement } from "react";

import type { IShapeDocument } from "../../document";
import { type IShapeUiLocale, SHAPE_UI_LOCALE_FR, ShapeUiLocaleProvider } from "../../mui-theme";
import { createShapeEditorStore, type IShapeEditorStore, ShapeEditorProvider } from "../../react";
import { dimensionDocument } from "../../test-utils";

/** Options de {@link renderInEditor}. */
export interface IRenderInEditorOptions {
  /** Document de l'éditeur (`dimensionDocument()` par défaut). */
  readonly document?: IShapeDocument;
  /** Store déjà créé (remplace `document`). */
  readonly store?: IShapeEditorStore;
  /** Locale de l'interface (française par défaut). */
  readonly locale?: IShapeUiLocale;
}

/** Rendu sous un éditeur, avec son store et un utilisateur simulé. */
export interface IRenderInEditorResult extends RenderResult {
  readonly store: IShapeEditorStore;
  readonly user: UserEvent;
}

/**
 * Rend un composant de `/mui` sous un `ShapeEditorProvider` et un `ShapeUiLocaleProvider`.
 *
 * @param ui - Composant à rendre.
 * @param options - Document, store ou locale.
 * @returns Le rendu, le store et l'utilisateur simulé.
 * @internal
 */
export function renderInEditor(
  ui: ReactElement,
  options: IRenderInEditorOptions = {},
): IRenderInEditorResult {
  const store = options.store ?? createShapeEditorStore(options.document ?? dimensionDocument());
  const user = userEvent.setup();
  const result = render(
    <ShapeUiLocaleProvider locale={options.locale ?? SHAPE_UI_LOCALE_FR}>
      <ShapeEditorProvider store={store}>{ui}</ShapeEditorProvider>
    </ShapeUiLocaleProvider>,
  );
  return { ...result, store, user };
}
