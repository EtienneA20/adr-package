import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer, assertPixelSide } from "../pixel-check";
import { resizePixels } from "../resize-pixels";

/**
 * Variante de résolution d'une image.
 *
 * @example
 * ```ts
 * const [{ size, image }] = createVariants(texture, [512]);
 * ```
 * @since 0.1.0
 */
export interface IImageVariant {
  /** Taille demandée : plus grand côté maximal (pixels). */
  readonly size: number;
  /** Image réduite (ou l'originale si elle est déjà assez petite). */
  readonly image: IPixelBuffer;
}

/**
 * Crée des variantes de résolution d'une image (chargement progressif, appareils modestes) :
 * pour chaque taille, l'image réduite par moyenne de zone pour que son plus grand côté ne la
 * dépasse pas, proportions gardées. Une image n'est jamais agrandie.
 *
 * @param image - Image.
 * @param sizes - Plus grands côtés voulus (pixels).
 * @returns Les variantes, dans l'ordre des tailles.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image ou une taille invalide.
 * @example
 * ```ts
 * const variants = createVariants(texture, [2048, 1024, 512]);
 * ```
 * @since 0.1.0
 */
export function createVariants(image: IPixelBuffer, sizes: readonly number[]): IImageVariant[] {
  assertPixelBuffer(image);
  sizes.forEach((size, index) => {
    assertPixelSide(size, `sizes[${String(index)}]`);
  });
  return sizes.map((size) => {
    const scale = size / Math.max(image.width, image.height);
    if (scale >= 1) return { size, image };
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    return { size, image: resizePixels(image, width, height) };
  });
}
