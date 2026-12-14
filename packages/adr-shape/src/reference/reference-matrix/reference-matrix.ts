import type { IReferenceImage } from "../../document";
import {
  type IMatrix2D,
  multiplyMatrices,
  rotationMatrix,
  scalingMatrix,
  translationMatrix,
} from "../../transform";

/**
 * Matrice pixels de l'image → document : les pixels ont leur origine en haut à gauche et
 * l'axe y vers le bas (repère des images) ; ils sont retournés autour du bas de l'image, mis
 * à l'échelle, tournés autour du coin inférieur gauche puis placés à `position`.
 *
 * @param reference - Calque.
 * @returns La matrice.
 * @example
 * ```ts
 * const corner = applyToPoint(referenceMatrix(photo), vec2(0, photo.height)); // photo.position
 * ```
 * @since 0.1.0
 */
export function referenceMatrix(reference: IReferenceImage): IMatrix2D {
  const flip: IMatrix2D = { a: 1, b: 0, c: 0, d: -1, e: 0, f: reference.height };
  const placed = multiplyMatrices(
    translationMatrix(reference.position.x, reference.position.y),
    rotationMatrix(reference.rotation),
  );
  return multiplyMatrices(
    placed,
    multiplyMatrices(scalingMatrix(reference.scale, reference.scale), flip),
  );
}
