import type { IGridSettings } from "../../document";
import type { IVec2 } from "../../vector";
import type { ESnapKind } from "../snap-kind";

/**
 * Réglages d'un appel à `snapPoint`.
 *
 * @example
 * ```ts
 * const options: ISnapOptions = { radius: 8 / viewport.zoom, origin: dragStart };
 * ```
 * @since 0.1.0
 */
export interface ISnapOptions {
  /**
   * Rayon d'aimantation (mm, ≥ 0). Un éditeur le déduit d'un rayon en pixels divisé par le
   * zoom, pour un comportement constant à l'écran.
   */
  readonly radius: number;
  /** Types actifs, par priorité décroissante (défaut `DEFAULT_SNAP_KINDS`). */
  readonly kinds?: readonly ESnapKind[];
  /** Grille (défaut : celle de l'index, donc du document). */
  readonly grid?: IGridSettings;
  /** Pas d'angle de `ANGLE` (radians, strictement positif, défaut π / 12, soit 15°). */
  readonly angleStep?: number;
  /** Point de départ du geste, requis pour `ANGLE` (ignoré sinon). */
  readonly origin?: IVec2;
}
