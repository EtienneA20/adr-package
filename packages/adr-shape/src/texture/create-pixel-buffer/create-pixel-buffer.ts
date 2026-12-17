import { assertArgument } from "../../assert";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelSide } from "../pixel-check";

/**
 * Crée une image d'une couleur unie (noir transparent par défaut).
 *
 * @param width - Largeur (pixels, entier de 1 à 16 384).
 * @param height - Hauteur (pixels, entier de 1 à 16 384).
 * @param fill - Couleur RGBA, chaque composante de 0 à 255.
 * @returns L'image.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une dimension ou une composante invalide.
 * @example
 * ```ts
 * const white = createPixelBuffer(256, 256, [255, 255, 255, 255]);
 * ```
 * @since 0.1.0
 */
export function createPixelBuffer(
  width: number,
  height: number,
  fill: readonly [number, number, number, number] = [0, 0, 0, 0],
): IPixelBuffer {
  assertPixelSide(width, "width");
  assertPixelSide(height, "height");
  assertArgument(
    fill.every((value) => Number.isInteger(value) && value >= 0 && value <= 255),
    "fill",
    fill.join(", "),
    "quatre entiers de 0 à 255",
  );
  const data = new Uint8ClampedArray(width * height * 4);
  if (fill.some((value) => value !== 0)) {
    for (let index = 0; index < data.length; index += 4) data.set(fill, index);
  }
  return { data, width, height };
}
