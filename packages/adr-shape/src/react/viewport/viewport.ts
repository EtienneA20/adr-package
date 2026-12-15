import type { IVec2 } from "../../vector";

/**
 * Vue de l'éditeur : passage du document (mm, y vers le haut) à l'écran (pixels, y vers le
 * bas). Un point du document `p` s'affiche en `(offset.x + zoom · p.x, offset.y − zoom · p.y)`.
 *
 * @example
 * ```ts
 * const viewport: IViewport = { zoom: 4, offset: vec2(20, 300) }; // 4 px par mm
 * ```
 * @since 0.1.0
 */
export interface IViewport {
  /** Échelle (pixels par millimètre), strictement positive. */
  readonly zoom: number;
  /** Position à l'écran (pixels) de l'origine du document. */
  readonly offset: IVec2;
}
