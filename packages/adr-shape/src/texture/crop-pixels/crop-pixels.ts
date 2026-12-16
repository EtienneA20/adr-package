import { assertArgument } from "../../assert";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer, assertPixelSide } from "../pixel-check";
import type { IPixelRect } from "../pixel-rect";

/**
 * Recadre une image.
 *
 * @param image - Image.
 * @param rect - Rectangle gardé, entièrement dans l'image.
 * @returns La partie recadrée (nouveau tampon).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image invalide ou un rectangle vide,
 * non entier ou qui sort de l'image.
 * @example
 * ```ts
 * const sample = cropPixels(photo, { x: 100, y: 50, width: 512, height: 512 });
 * ```
 * @since 0.1.0
 */
export function cropPixels(image: IPixelBuffer, rect: IPixelRect): IPixelBuffer {
  assertPixelBuffer(image);
  const { x, y, width, height } = rect;
  assertPixelSide(width, "rect.width");
  assertPixelSide(height, "rect.height");
  assertArgument(
    Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0,
    "rect",
    `${String(x)}, ${String(y)}`,
    "un coin aux coordonnées entières positives",
  );
  assertArgument(
    x + width <= image.width && y + height <= image.height,
    "rect",
    `${String(x)}, ${String(y)}, ${String(width)} × ${String(height)}`,
    `un rectangle dans l'image (${String(image.width)} × ${String(image.height)})`,
  );
  const data = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    const start = ((y + row) * image.width + x) * 4;
    data.set(image.data.subarray(start, start + width * 4), row * width * 4);
  }
  return { data, width, height };
}
