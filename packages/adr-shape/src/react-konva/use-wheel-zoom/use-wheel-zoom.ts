import { type RefObject, useEffect } from "react";

import { type IShapeEditorStore, zoomViewportAt } from "../../react";
import { vec2 } from "../../vector";

/** Zoom par pixel de défilement de la molette (exponentiel : symétrique avant / arrière). */
const WHEEL_ZOOM_RATE = 0.0015;

/** Pixels par ligne, pour une molette qui défile par lignes (`deltaMode` 1). */
const LINE_HEIGHT = 16;

/**
 * Molette : zoom autour du pointeur. L'écouteur n'est pas passif, pour empêcher la page de
 * défiler sous le canevas ; tant que le canevas est inactif, la page défile.
 *
 * @param ref - Élément du canevas.
 * @param store - Store de l'éditeur.
 * @param active - Le canevas prend la molette.
 * @internal
 */
export function useWheelZoom(
  ref: RefObject<HTMLElement | null>,
  store: IShapeEditorStore,
  active: boolean,
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element || !active) return undefined;
    const onWheel = (event: WheelEvent): void => {
      event.preventDefault();
      const pixels = event.deltaMode === 1 ? event.deltaY * LINE_HEIGHT : event.deltaY;
      const rect = element.getBoundingClientRect();
      const anchor = vec2(event.clientX - rect.left, event.clientY - rect.top);
      const factor = Math.exp(-pixels * WHEEL_ZOOM_RATE);
      store.setViewport(zoomViewportAt(store.getState().viewport, anchor, factor));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("wheel", onWheel);
    };
  }, [ref, store, active]);
}
