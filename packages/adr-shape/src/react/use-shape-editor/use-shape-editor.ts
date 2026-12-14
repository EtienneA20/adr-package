import { useCallback, useRef, useSyncExternalStore } from "react";

import type { IShapeEditorState } from "../shape-editor-state";
import { useShapeEditorStore } from "../use-shape-editor-store";

/** Dernière valeur choisie, l'état et le sélecteur dont elle vient. */
interface ISelected<T> {
  /** État lu. */
  readonly state: IShapeEditorState;
  /** Sélecteur utilisé (un nouveau sélecteur relit l'état). */
  readonly selector: (state: IShapeEditorState) => T;
  /** Valeur choisie. */
  readonly value: T;
}

/**
 * Lit une partie de l'état de l'éditeur : le composant ne se rend à nouveau que si la valeur
 * choisie change (`Object.is`, ou `equals` pour une valeur dérivée recréée à chaque lecture).
 *
 * @typeParam T - Type de la valeur choisie.
 * @param selector - Choisit la valeur dans l'état.
 * @param equals - Égalité de deux valeurs (défaut `Object.is`).
 * @returns La valeur choisie.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const zoom = useShapeEditor((state) => state.viewport.zoom);
 * const count = useShapeEditor((state) => state.selection.length);
 * ```
 * @since 0.1.0
 */
export function useShapeEditor<T>(
  selector: (state: IShapeEditorState) => T,
  equals: (a: T, b: T) => boolean = Object.is,
): T {
  const store = useShapeEditorStore();
  const last = useRef<ISelected<T> | undefined>(undefined);
  const getSnapshot = useCallback((): T => {
    const state = store.getState();
    const previous = last.current;
    if (previous?.state === state && previous.selector === selector) return previous.value;
    const value = selector(state);
    const kept = previous && equals(previous.value, value) ? previous.value : value;
    last.current = { state, selector, value: kept };
    return kept;
  }, [store, selector, equals]);
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
