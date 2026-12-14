import type { IFlattenOptions } from "../../bezier";
import type { IIdOptions } from "../../create";
import type { EOffsetJoin } from "../offset-join";

/**
 * Options de `offsetContour`. `tolerance` (défaut `DEFAULT_FLATTEN_TOLERANCE`) borne l'écart
 * entre le résultat et le décalage exact.
 *
 * @example
 * ```ts
 * const options: IOffsetOptions = { join: EOffsetJoin.ROUND, tolerance: 0.005, fit: true };
 * ```
 * @since 0.1.0
 */
export interface IOffsetOptions extends IFlattenOptions, IIdOptions {
  /** Forme des coins saillants (défaut `ROUND`). */
  readonly join?: EOffsetJoin;
  /** Longueur maximale d'un coin `MITER`, en multiples de `|distance|` (défaut 4, au moins 1). */
  readonly miterLimit?: number;
  /** Réajuste le résultat en cubiques (`fitPolyline`) au lieu de rendre des polygones. */
  readonly fit?: boolean;
}
