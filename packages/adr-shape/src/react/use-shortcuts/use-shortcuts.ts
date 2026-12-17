import { findShortcut } from "@etiennea20/adr-misc";
import { type RefObject, useEffect, useRef } from "react";

import { runShortcut } from "../run-shortcut";
import { DEFAULT_SHORTCUTS, type IShortcutBindings } from "../shortcut-bindings";
import { useShapeEditorStore } from "../use-shape-editor-store";

/**
 * Vrai si la touche vise un champ de saisie : la frappe y garde son sens (Retour arrière
 * efface un caractère, pas la sélection).
 *
 * @param target - Cible de l'événement.
 * @returns Vrai pour un champ, une liste ou un contenu éditable.
 */
function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Raccourcis clavier de l'éditeur sur un élément (le canevas, ou un conteneur de toute
 * l'interface) : annuler / rétablir, supprimer, dupliquer, tout sélectionner, Échap, outils,
 * zoom, flèches et Tab (voir `DEFAULT_SHORTCUTS`). Une touche consommée n'a plus son effet par
 * défaut ; la frappe dans un champ de saisie est ignorée. Le zoom au clavier est centré sur
 * l'élément, et l'ajustement utilise sa taille.
 *
 * @param target - Élément qui reçoit les touches (il doit pouvoir prendre le focus).
 * @param bindings - Liaisons qui remplacent celles de `DEFAULT_SHORTCUTS`, action par action.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const ref = useRef<HTMLDivElement>(null);
 * useShortcuts(ref, { [EShortcutAction.TOOL_CALIBRATE]: ["k"] });
 * return <div ref={ref} tabIndex={0}>…</div>;
 * ```
 * @since 0.1.0
 */
export function useShortcuts(
  target: RefObject<HTMLElement | null>,
  bindings?: Partial<IShortcutBindings>,
): void {
  const store = useShapeEditorStore();
  const merged = useRef<IShortcutBindings>(DEFAULT_SHORTCUTS);
  useEffect(() => {
    merged.current = { ...DEFAULT_SHORTCUTS, ...bindings };
  });
  useEffect(() => {
    const element = target.current;
    if (!element) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.isComposing || isEditable(event.target)) return;
      const action = findShortcut(merged.current, event);
      if (action === undefined) return;
      const size = { width: element.clientWidth, height: element.clientHeight };
      const context = { size, shift: event.shiftKey, alt: event.altKey };
      if (runShortcut(store, action, context)) event.preventDefault();
    };
    element.addEventListener("keydown", onKeyDown);
    return () => {
      element.removeEventListener("keydown", onKeyDown);
    };
  }, [store, target]);
}
