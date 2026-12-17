import { assertPositive } from "../../assert";
import { gaussianBlur } from "../gaussian-blur";
import { luminanceOf } from "../luminance";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer } from "../pixel-check";
import { byteAt, realAt } from "../texel";

/** Luminance floutée minimale : évite de diviser par une zone presque noire. */
const MIN_LIGHT = 1e-3;

/**
 * Moyenne de valeurs, par une boucle simple (`reduce` appelle une fonction par pixel).
 *
 * @param values - Valeurs, au moins une.
 * @returns La moyenne.
 */
function meanOf(values: Float64Array): number {
  let sum = 0;
  for (let index = 0; index < values.length; index += 1) sum += realAt(values, index);
  return sum / values.length;
}

/**
 * Options de `equalizeLighting`.
 *
 * @example
 * ```ts
 * const options: IEqualizeLightingOptions = { radius: 64 };
 * ```
 * @since 0.1.0
 */
export interface IEqualizeLightingOptions {
  /** Écart type du flou, en pixels, strictement positif (défaut : un huitième du plus petit côté). */
  readonly radius?: number;
}

/**
 * Égalise l'éclairage d'une photo de matériau : supprime les variations lentes (vignetage,
 * lumière rasante, ombre portée) en gardant le grain. Chaque pixel est divisé par la luminance
 * moyenne de son voisinage (flou gaussien large, approché par trois flous de boîte, Wells 1986),
 * puis ramené à la luminance moyenne de l'image. Les bords sont repliés : une image raccordable
 * le reste. L'alpha n'est pas modifié.
 *
 * @param image - Image.
 * @param options - `radius` : écart type du flou (pixels, défaut un huitième du plus petit côté).
 * @returns L'image égalisée (nouveau tampon).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image invalide ou un rayon qui n'est
 * pas strictement positif.
 * @example
 * ```ts
 * const even = equalizeLighting(photo, { radius: 64 });
 * ```
 * @since 0.1.0
 */
export function equalizeLighting(
  image: IPixelBuffer,
  options: IEqualizeLightingOptions = {},
): IPixelBuffer {
  assertPixelBuffer(image);
  const { width, height } = image;
  const { radius = Math.max(1, Math.min(width, height) / 8) } = options;
  assertPositive(radius, "radius");
  const luminance = luminanceOf(image);
  const blurred = gaussianBlur(luminance, image, radius);
  const mean = meanOf(luminance);
  const source = image.data;
  const data = new Uint8ClampedArray(source.length);
  for (let index = 0, offset = 0; index < luminance.length; index += 1, offset += 4) {
    const factor = mean / Math.max(MIN_LIGHT, realAt(blurred, index));
    data[offset] = byteAt(source, offset) * factor;
    data[offset + 1] = byteAt(source, offset + 1) * factor;
    data[offset + 2] = byteAt(source, offset + 2) * factor;
    data[offset + 3] = byteAt(source, offset + 3);
  }
  return { data, width, height };
}
