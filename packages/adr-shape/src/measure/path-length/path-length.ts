import { assertPositive } from "../../assert";
import { pathSegments, type IPath } from "../../path";
import { DEFAULT_PRECISION } from "../../units";
import { bezierLength } from "../bezier-length";
import type { IPrecisionOptions } from "../precision-options";

/**
 * Longueur d'un tracé (segment de fermeture compris pour un tracé fermé), à `precision` près.
 *
 * La précision est répartie entre les segments : l'erreur totale reste sous `precision`.
 *
 * @param path - Tracé.
 * @param options - Précision visée.
 * @returns La longueur (mm) ; 0 pour un tracé sans segment.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la précision n'est pas strictement positive.
 * @example
 * ```ts
 * pathLength(createRectanglePath(vec2(0, 0), 30, 20)); // 100
 * ```
 * @since 0.1.0
 */
export function pathLength(path: IPath, options: IPrecisionOptions = {}): number {
  const precision = options.precision ?? DEFAULT_PRECISION;
  assertPositive(precision, "precision");
  const segments = pathSegments(path);
  const share = { precision: precision / Math.max(1, segments.length) };
  return segments.reduce((sum, segment) => sum + bezierLength(segment, share), 0);
}
