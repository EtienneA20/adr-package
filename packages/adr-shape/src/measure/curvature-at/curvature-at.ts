import { bezierSample } from "../../bezier";
import { resolveLocation, type IPath, type IPathLocation } from "../../path";

/**
 * Courbure signée d'un tracé en une position : positive quand le tracé tourne à gauche (sens
 * trigonométrique), négative à droite, nulle sur un segment droit. Le rayon de courbure vaut
 * `1 / |courbure|` (rayon d'outil minimal, cote de rayon).
 *
 * Sur une ancre (`t = 0`), c'est la courbure du segment qui en part. Aux points singuliers
 * (poignée nulle), la courbure vaut 0 (voir `bezierSample`).
 *
 * @param path - Tracé.
 * @param location - Position sur le tracé.
 * @returns La courbure (1/mm).
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND`, `INVALID_PARAMETER` ou `INVALID_PATH` :
 * voir `resolveLocation`.
 * @example
 * ```ts
 * const circle = createCirclePath(vec2(0, 0), 10);
 * 1 / curvatureAt(circle, { anchorId: circle.anchors[0].id, t: 0.5 }); // ≈ 10
 * ```
 * @since 0.1.0
 */
export function curvatureAt(path: IPath, location: IPathLocation): number {
  const { segment, t } = resolveLocation(path, location);
  return bezierSample(segment, t).curvature;
}
