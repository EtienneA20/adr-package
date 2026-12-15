import { assertArgument, assertPositive } from "../../assert";
import { type IVec2, vec2 } from "../../vector";
import type { IViewport } from "../viewport";

/**
 * Limites du zoom (pixels par millimètre).
 *
 * @example
 * ```ts
 * const limits: IZoomLimits = { min: 0.05, max: 200 };
 * ```
 * @since 0.1.0
 */
export interface IZoomLimits {
  /** Zoom minimal (défaut 0,01 : 1 m tient dans 10 px). */
  readonly min?: number;
  /** Zoom maximal (défaut 1 000 : 1 µm par pixel). */
  readonly max?: number;
}

/** Zoom minimal par défaut. */
const DEFAULT_MIN_ZOOM = 0.01;

/** Zoom maximal par défaut. */
const DEFAULT_MAX_ZOOM = 1000;

/**
 * Zoome de `factor` en gardant fixe le point de l'écran `anchor` (molette, pincement,
 * boutons « + » et « − » autour du centre).
 *
 * @param viewport - Vue.
 * @param anchor - Point de l'écran qui reste immobile (pixels).
 * @param factor - Facteur de zoom, strictement positif (2 : deux fois plus gros).
 * @param limits - Zoom minimal et maximal.
 * @returns La nouvelle vue (zoom ramené dans les limites).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le facteur ou une limite n'est pas
 * strictement positif, ou si `min` dépasse `max`.
 * @example
 * ```ts
 * setViewport(zoomViewportAt(viewport, vec2(event.offsetX, event.offsetY), 1.1));
 * ```
 * @since 0.1.0
 */
export function zoomViewportAt(
  viewport: IViewport,
  anchor: IVec2,
  factor: number,
  limits: IZoomLimits = {},
): IViewport {
  const { min = DEFAULT_MIN_ZOOM, max = DEFAULT_MAX_ZOOM } = limits;
  assertPositive(factor, "factor");
  assertPositive(min, "min");
  assertPositive(max, "max");
  assertArgument(min <= max, "min", min, "inférieur ou égal à max");
  const zoom = Math.min(max, Math.max(min, viewport.zoom * factor));
  const ratio = zoom / viewport.zoom;
  return {
    zoom,
    offset: vec2(
      anchor.x - (anchor.x - viewport.offset.x) * ratio,
      anchor.y - (anchor.y - viewport.offset.y) * ratio,
    ),
  };
}
