import { itemAt } from "../../assert";
import { EPSILON } from "../../units";
import { type IVec2, vec2Add, vec2Distance, vec2Lerp, vec2Sub } from "../../vector";
import type { IShapeEditorStore } from "../shape-editor-store";
import { zoomViewportAt } from "../zoom-viewport-at";

/**
 * Pincement à deux pointeurs en cours.
 *
 * @internal
 */
export interface IPinchGesture {
  /** Les pointeurs ont bougé (positions à l'écran par identifiant). */
  readonly move: (pointers: ReadonlyMap<number, IVec2>) => void;
}

/**
 * Pincement et défilement à deux doigts : l'écart des pointeurs règle le zoom autour de leur
 * milieu de départ, et le déplacement du milieu fait défiler. Tout est calculé depuis la vue
 * de départ, pour qu'aucune erreur ne s'accumule au fil des mouvements.
 *
 * @param store - Store de l'éditeur.
 * @param pointers - Les deux pointeurs au départ (positions à l'écran).
 * @returns Le geste.
 * @internal
 */
export function pinchGesture(
  store: IShapeEditorStore,
  pointers: ReadonlyMap<number, IVec2>,
): IPinchGesture {
  const [[idA, a0], [idB, b0]] = [itemAt([...pointers], 0), itemAt([...pointers], 1)];
  const viewport = store.getState().viewport;
  const middle = vec2Lerp(a0, b0, 0.5);
  const spread = vec2Distance(a0, b0);
  return {
    move: (current) => {
      const a = current.get(idA);
      const b = current.get(idB);
      if (!a || !b || spread < EPSILON || vec2Distance(a, b) < EPSILON) return;
      const zoomed = zoomViewportAt(viewport, middle, vec2Distance(a, b) / spread);
      const shift = vec2Sub(vec2Lerp(a, b, 0.5), middle);
      store.setViewport({ zoom: zoomed.zoom, offset: vec2Add(zoomed.offset, shift) });
    },
  };
}
