import { assertArgument, assertPositive } from "../../assert";
import type { IReferenceImage } from "../../document";
import { applyToPoint } from "../../transform";
import { EPSILON } from "../../units";
import { type IVec2, vec2Add, vec2Distance, vec2Sub } from "../../vector";
import { referenceMatrix } from "../reference-matrix";

/**
 * Calibre l'échelle d'un calque : `a` et `b` sont deux points de l'image (pixels, origine en
 * haut à gauche) dont la distance réelle est `distance` (mm), par exemple les extrémités d'une
 * règle photographiée. Le point `a` garde sa place dans le document.
 *
 * @param reference - Calque.
 * @param a - Premier point de l'image (pixels).
 * @param b - Second point de l'image (pixels).
 * @param distance - Distance réelle entre les deux points (mm), strictement positive.
 * @returns Le calque recalibré.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si les points sont confondus ou si la distance
 * n'est pas strictement positive.
 * @example
 * ```ts
 * // La règle de 300 mm va du pixel (120, 840) au pixel (3720, 860).
 * const calibrated = calibrateReference(photo, vec2(120, 840), vec2(3720, 860), 300);
 * ```
 * @since 0.1.0
 */
export function calibrateReference(
  reference: IReferenceImage,
  a: IVec2,
  b: IVec2,
  distance: number,
): IReferenceImage {
  assertPositive(distance, "distance");
  const pixels = vec2Distance(a, b);
  assertArgument(pixels > EPSILON, "b", `(${String(b.x)}, ${String(b.y)})`, "distinct de a");
  const before = applyToPoint(referenceMatrix(reference), a);
  const scaled = { ...reference, scale: distance / pixels };
  const after = applyToPoint(referenceMatrix(scaled), a);
  return { ...scaled, position: vec2Add(reference.position, vec2Sub(before, after)) };
}
