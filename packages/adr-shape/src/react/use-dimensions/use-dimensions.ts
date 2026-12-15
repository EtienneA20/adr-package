import { useCallback } from "react";

import { EShapeCommandType } from "../../command";
import { dimensionCommand, dimensionText, findDimension, measureDimension } from "../../dimension";
import type { Dimension } from "../../document";
import { fillTemplate } from "../locale-message";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Résultat de {@link useDimensions}.
 *
 * @example
 * ```tsx
 * const { dimensions, setValue }: IUseDimensionsResult = useDimensions();
 * ```
 * @since 0.1.0
 */
export interface IUseDimensionsResult {
  /** Cotes du document. */
  readonly dimensions: readonly Dimension[];
  /** Valeur actuelle d'une cote (mm). */
  readonly valueOf: (dimensionId: string) => number;
  /** Texte affiché d'une cote, dans l'unité d'affichage du document. */
  readonly textOf: (dimensionId: string) => string;
  /** Saisit la valeur d'une cote pilotante (mm), puis annonce la nouvelle valeur. */
  readonly setValue: (dimensionId: string, value: number) => void;
  /** Ajoute une cote, ou remplace celle qui porte le même identifiant. */
  readonly add: (dimension: Dimension) => void;
  /** Retire une cote. */
  readonly remove: (dimensionId: string) => void;
}

/**
 * Cotes du document : lecture des valeurs et cotes pilotantes (panneau des cotes, champ de
 * saisie au double-clic). Chaque action est une entrée d'historique.
 *
 * @returns Les cotes et les actions. Les actions lèvent les erreurs de `measureDimension`,
 * `dimensionCommand` et `applyCommand` (`DIMENSION_NOT_FOUND`, `NOT_DRIVABLE`…).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { textOf, setValue } = useDimensions();
 * <input defaultValue={textOf("longueur")} onBlur={(e) => setValue("longueur", Number(e.target.value))} />;
 * ```
 * @since 0.1.0
 */
export function useDimensions(): IUseDimensionsResult {
  const store = useShapeEditorStore();
  const document = useShapeEditor((state) => state.editor.document);
  const valueOf = useCallback(
    (dimensionId: string) => measureDimension(document, findDimension(document, dimensionId)),
    [document],
  );
  const textOf = useCallback(
    (dimensionId: string) => {
      const dimension = findDimension(document, dimensionId);
      const value = measureDimension(document, dimension);
      const { decimalSeparator } = store.locale;
      return dimensionText(dimension, value, document.displayUnit, { decimalSeparator });
    },
    [document, store],
  );
  const setValue = useCallback(
    (dimensionId: string, value: number) => {
      const current = store.getState().editor.document;
      const command = dimensionCommand(current, dimensionId, value);
      store.execute(command, { label: store.locale.actions.setDimension });
      const next = store.getState().editor.document;
      const dimension = findDimension(next, dimensionId);
      const text = dimensionText(dimension, measureDimension(next, dimension), next.displayUnit, {
        decimalSeparator: store.locale.decimalSeparator,
      });
      store.announce(fillTemplate(store.locale.announce.dimension, { text }));
    },
    [store],
  );
  const add = useCallback(
    (dimension: Dimension) => {
      store.execute(
        { type: EShapeCommandType.SET_DIMENSION, dimension },
        { label: store.locale.actions.addDimension },
      );
    },
    [store],
  );
  const remove = useCallback(
    (dimensionId: string) => {
      store.execute({ type: EShapeCommandType.REMOVE_DIMENSION, dimensionId });
    },
    [store],
  );
  return { dimensions: document.dimensions, valueOf, textOf, setValue, add, remove };
}
