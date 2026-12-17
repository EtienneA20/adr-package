import { cropPixels } from "../crop-pixels";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer, assertPixelSide } from "../pixel-check";
import { resizePixels } from "../resize-pixels";

/**
 * Crée une miniature carrée : le plus grand carré centré de l'image, redimensionné.
 *
 * @param image - Image.
 * @param size - Côté de la miniature (pixels).
 * @returns La miniature.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image ou une taille invalide.
 * @example
 * ```ts
 * const thumbnail = createThumbnail(texture, 128);
 * ```
 * @since 0.1.0
 */
export function createThumbnail(image: IPixelBuffer, size: number): IPixelBuffer {
  assertPixelBuffer(image);
  assertPixelSide(size, "size");
  const side = Math.min(image.width, image.height);
  const square = cropPixels(image, {
    x: Math.floor((image.width - side) / 2),
    y: Math.floor((image.height - side) / 2),
    width: side,
    height: side,
  });
  return resizePixels(square, size, size);
}
