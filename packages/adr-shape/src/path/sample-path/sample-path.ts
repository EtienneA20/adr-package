import { bezierSample, type ICurveSample } from "../../bezier";
import type { IPathLocation } from "../path-location";
import type { IPath } from "../path-model";
import { resolveLocation } from "../resolve-location";

/**
 * Point, tangente, normale et courbure d'un tracé à une position.
 *
 * @param path - Tracé.
 * @param location - Position sur le tracé.
 * @returns L'échantillon (voir `bezierSample` pour les points singuliers).
 * @throws {@link ShapeError} Voir {@link resolveLocation}.
 * @example
 * ```ts
 * const { point, normal } = samplePath(path, { anchorId: "a2", t: 0.5 });
 * ```
 * @since 0.1.0
 */
export function samplePath(path: IPath, location: IPathLocation): ICurveSample {
  const { segment, t } = resolveLocation(path, location);
  return bezierSample(segment, t);
}
