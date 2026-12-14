import type { IVec2 } from "../../vector";

/**
 * Segment de Bézier cubique en coordonnées absolues (mm).
 *
 * Forme de travail des algorithmes sur un segment isolé ; un tracé (`IPath`) stocke des
 * ancres à poignées relatives et fournit ses segments sous cette forme (`pathSegments`).
 *
 * @example
 * ```ts
 * const curve: ICubicBezier = {
 *   p0: vec2(0, 0),
 *   p1: vec2(0, 10),
 *   p2: vec2(20, 10),
 *   p3: vec2(20, 0),
 * };
 * ```
 * @since 0.1.0
 */
export interface ICubicBezier {
  /** Point de départ. */
  readonly p0: IVec2;
  /** Point de contrôle de départ (extrémité de la poignée sortante). */
  readonly p1: IVec2;
  /** Point de contrôle d'arrivée (extrémité de la poignée entrante). */
  readonly p2: IVec2;
  /** Point d'arrivée. */
  readonly p3: IVec2;
}
