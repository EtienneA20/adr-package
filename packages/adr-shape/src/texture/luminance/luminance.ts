import type { IPixelBuffer } from "../pixel-buffer";
import { byteAt } from "../texel";

/**
 * Luminance d'une couleur RGB (coefficients de la recommandation UIT-R BT.709), sur les
 * valeurs codées : une approximation suffisante pour une hauteur ou une rugosité.
 *
 * @param red - Rouge, de 0 à 255.
 * @param green - Vert, de 0 à 255.
 * @param blue - Bleu, de 0 à 255.
 * @returns La luminance, de 0 à 1.
 * @internal
 */
export function pixelLuminance(red: number, green: number, blue: number): number {
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
}

/**
 * Luminance de chaque pixel d'une image.
 *
 * @param image - Image.
 * @returns Les luminances (0 à 1), ligne par ligne.
 * @internal
 */
export function luminanceOf(image: IPixelBuffer): Float64Array {
  const values = new Float64Array(image.width * image.height);
  for (let index = 0; index < values.length; index++) {
    const offset = index * 4;
    const { data } = image;
    values[index] = pixelLuminance(
      byteAt(data, offset),
      byteAt(data, offset + 1),
      byteAt(data, offset + 2),
    );
  }
  return values;
}
