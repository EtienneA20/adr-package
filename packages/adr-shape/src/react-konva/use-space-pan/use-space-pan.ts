import { type RefObject, useEffect } from "react";

import { EEditorTool, type IShapeEditorStore } from "../../react";

/**
 * Espace maintenu : outil Main le temps de l'appui, puis retour à l'outil précédent.
 *
 * @param ref - Élément du canevas.
 * @param store - Store de l'éditeur.
 * @internal
 */
export function useSpacePan(ref: RefObject<HTMLElement | null>, store: IShapeEditorStore): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    let previous: EEditorTool | undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== " " || event.target !== element) return;
      event.preventDefault();
      if (previous !== undefined) return;
      previous = store.getState().tool;
      store.setTool(EEditorTool.PAN);
    };
    const onKeyUp = (event: KeyboardEvent): void => {
      if (event.key !== " " || previous === undefined) return;
      store.setTool(previous);
      previous = undefined;
    };
    element.addEventListener("keydown", onKeyDown);
    element.addEventListener("keyup", onKeyUp);
    return () => {
      element.removeEventListener("keydown", onKeyDown);
      element.removeEventListener("keyup", onKeyUp);
    };
  }, [ref, store]);
}
