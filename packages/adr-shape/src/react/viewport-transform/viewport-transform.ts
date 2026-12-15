import { type IVec2, vec2 } from "../../vector";
import type { IViewport } from "../viewport";

/**
 * Position à l'écran (pixels, y vers le bas) d'un point du document.
 *
 * @param viewport - Vue.
 * @param point - Point du document (mm, y vers le haut).
 * @returns Le point à l'écran.
 * @example
 * ```ts
 * worldToScreen({ zoom: 2, offset: vec2(10, 100) }, vec2(5, 5)); // { x: 20, y: 90 }
 * ```
 * @since 0.1.0
 */
export function worldToScreen(viewport: IViewport, point: IVec2): IVec2 {
  return vec2(
    viewport.offset.x + viewport.zoom * point.x,
    viewport.offset.y - viewport.zoom * point.y,
  );
}

/**
 * Point du document sous une position de l'écran (inverse de {@link worldToScreen}).
 *
 * @param viewport - Vue.
 * @param point - Point à l'écran (pixels, y vers le bas).
 * @returns Le point du document (mm).
 * @example
 * ```ts
 * const pointer = screenToWorld(viewport, vec2(event.offsetX, event.offsetY));
 * ```
 * @since 0.1.0
 */
export function screenToWorld(viewport: IViewport, point: IVec2): IVec2 {
  return vec2(
    (point.x - viewport.offset.x) / viewport.zoom,
    (viewport.offset.y - point.y) / viewport.zoom,
  );
}
