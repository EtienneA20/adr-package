import { assertPositive } from "../../assert";
import { pixelLuminance } from "../luminance";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertInRange, assertPixelBuffer } from "../pixel-check";
import { byteAt, realAt } from "../texel";

/**
 * Réglages de couleur d'une image (`adjustColor`). Chaque réglage absent est neutre.
 *
 * @example
 * ```ts
 * const adjustment: IColorAdjustment = { brightness: 0.1, saturation: -0.3 };
 * ```
 * @since 0.1.0
 */
export interface IColorAdjustment {
  /** Luminosité ajoutée, de −1 (noir) à 1 (blanc) ; 0 neutre. */
  readonly brightness?: number;
  /** Contraste, de −1 (gris uni) à 1 (presque binaire) ; 0 neutre. */
  readonly contrast?: number;
  /** Saturation, de −1 (niveaux de gris) à 1 (doublée) ; 0 neutre. */
  readonly saturation?: number;
  /** Gamma, strictement positif : au-dessus de 1, éclaircit les tons moyens ; 1 neutre. */
  readonly gamma?: number;
}

/**
 * Facteur de contraste : de 0 (−1) à 100 (1), 1 pour 0.
 *
 * @param contrast - Contraste, de −1 à 1.
 * @returns Le facteur appliqué autour du gris moyen.
 */
function contrastFactor(contrast: number): number {
  return contrast >= 0 ? 1 / (1 - 0.99 * contrast) : 1 + contrast;
}

/**
 * Applique des réglages de couleur, dans l'ordre : luminosité, contraste (autour du gris
 * moyen), saturation (écart à la luminance), puis gamma. L'alpha n'est pas modifié.
 *
 * @param image - Image.
 * @param adjustment - Réglages.
 * @returns L'image réglée (nouveau tampon).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image invalide, un réglage hors de
 * [−1, 1] ou un gamma qui n'est pas strictement positif.
 * @example
 * ```ts
 * const warmer = adjustColor(texture, { brightness: 0.05, contrast: 0.2, gamma: 1.1 });
 * ```
 * @since 0.1.0
 */
export function adjustColor(image: IPixelBuffer, adjustment: IColorAdjustment): IPixelBuffer {
  assertPixelBuffer(image);
  const { brightness = 0, contrast = 0, saturation = 0, gamma = 1 } = adjustment;
  assertInRange(brightness, "brightness", { min: -1, max: 1 });
  assertInRange(contrast, "contrast", { min: -1, max: 1 });
  assertInRange(saturation, "saturation", { min: -1, max: 1 });
  assertPositive(gamma, "gamma");
  const factor = contrastFactor(contrast);
  const tone = Float64Array.from(
    { length: 256 },
    (_, value) => (value / 255 + brightness - 0.5) * factor + 0.5,
  );
  const exponent = 1 / gamma;
  const finish =
    gamma === 1
      ? (value: number) => 255 * value
      : (value: number) => 255 * Math.min(1, Math.max(0, value)) ** exponent;
  const data = new Uint8ClampedArray(image.data);
  const rgb = new Float64Array(3);
  for (let offset = 0; offset < data.length; offset += 4) {
    for (let channel = 0; channel < 3; channel++) {
      rgb[channel] = realAt(tone, byteAt(image.data, offset + channel));
    }
    const luma = pixelLuminance(realAt(rgb, 0), realAt(rgb, 1), realAt(rgb, 2)) * 255;
    for (let channel = 0; channel < 3; channel++) {
      data[offset + channel] = finish(luma + (realAt(rgb, channel) - luma) * (1 + saturation));
    }
  }
  return { data, width: image.width, height: image.height };
}
