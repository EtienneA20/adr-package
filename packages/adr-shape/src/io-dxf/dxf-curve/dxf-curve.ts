import type { IPath } from "../../path";

/**
 * Tracé lu d'une entité courbe, et s'il est approché (ellipse, spline rationnelle…) plutôt
 * qu'exact.
 *
 * @internal
 */
export interface IDxfCurve {
  readonly path: IPath;
  readonly approximated: boolean;
}
