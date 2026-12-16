import { assertPositive } from "../../assert";
import { gaussianBlur } from "../gaussian-blur";
import { luminanceOf } from "../luminance";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer } from "../pixel-check";
import { byteAt, realAt } from "../texel";

/** Luminance floutée minimale : évite de diviser par une zone presque noire. */
const MIN_LIGHT = 1e-3;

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
  options: { readonly radius?: number } = {},
): IPixelBuffer {
  assertPixelBuffer(image);
  const { width, height } = image;
  const { radius = Math.max(1, Math.min(width, height) / 8) } = options;
  assertPositive(radius, "radius");
  const luminance = luminanceOf(image);
  const blurred = gaussianBlur(luminance, image, radius);
  const mean = luminance.reduce((sum, value) => sum + value, 0) / luminance.length;
  const data = new Uint8ClampedArray(image.data);
  for (let index = 0; index < luminance.length; index++) {
    const factor = mean / Math.max(MIN_LIGHT, realAt(blurred, index));
    for (let channel = 0; channel < 3; channel++) {
      const offset = index * 4 + channel;
      data[offset] = byteAt(image.data, offset) * factor;
    }
  }
  return { data, width, height };
}
