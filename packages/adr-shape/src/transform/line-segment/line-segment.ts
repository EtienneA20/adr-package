import type { IVec2 } from "../../vector";

/**
 * Segment de droite orienté, de `from` vers `to` (axe d'un loft, ligne de coupe).
 *
 * @example
 * ```ts
 * const axis: ILineSegment = { from: { x: 0, y: 10 }, to: { x: 120, y: 10 } };
 * ```
 * @since 0.1.0
 */
export interface ILineSegment {
  /** Origine (mm). */
  readonly from: IVec2;
  /** Extrémité (mm). */
  readonly to: IVec2;
}
