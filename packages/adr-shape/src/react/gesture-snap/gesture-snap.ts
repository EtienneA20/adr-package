import { type ISnapIndex, snapPoint } from "../../snap";
import type { IVec2 } from "../../vector";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Point d'un geste à aimanter.
 *
 * @internal
 */
export interface IGesturePoint {
  /** Point visé (mm). */
  readonly point: IVec2;
  /** Point de départ du geste (aimantation angulaire). */
  readonly origin: IVec2;
  /** Vrai pour ignorer l'aimantation (Alt enfoncée). */
  readonly bypass: boolean;
}

/**
 * Aimante un point d'un geste selon les réglages du store et publie les aides à afficher. Le
 * rayon en pixels est converti en millimètres au zoom courant, pour un comportement constant
 * à l'écran ; Alt (`bypass`) ou des réglages désactivés laissent le point libre.
 *
 * @param store - Store de l'éditeur.
 * @param index - Cibles d'aimantation, construites au début du geste.
 * @param target - Point visé, départ du geste et contournement.
 * @returns Le point aimanté, ou `point` sans aimantation.
 * @internal
 */
export function snapGesturePoint(
  store: IShapeEditorStore,
  index: ISnapIndex,
  { point, origin, bypass }: IGesturePoint,
): IVec2 {
  const { snapping, viewport } = store.getState();
  const { enabled, radius, ...options } = snapping;
  if (!enabled || bypass) {
    store.setGuides([]);
    return point;
  }
  const result = snapPoint(point, index, { ...options, radius: radius / viewport.zoom, origin });
  store.setGuides(result.guides);
  return result.point;
}
