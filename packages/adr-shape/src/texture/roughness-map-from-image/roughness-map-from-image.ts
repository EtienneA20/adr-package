import { assertArgument } from "../../assert";
import { gaussianBlur } from "../gaussian-blur";
import { luminanceOf } from "../luminance";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertInRange, assertPixelBuffer } from "../pixel-check";
import { realAt } from "../texel";

/** Écart type du flou qui mesure le contraste local (pixels). */
const LOCAL_SIGMA = 2;

/** Poids du contraste local dans la rugosité. */
const LOCAL_WEIGHT = 2;

/**
 * Options de `roughnessMapFromImage`.
 *
 * @example
 * ```ts
 * const options: IRoughnessMapOptions = { min: 0.4, max: 0.8 };
 * ```
 * @since 0.1.0
 */
export interface IRoughnessMapOptions {
  /** Rugosité la plus faible, de 0 à 1 (défaut 0,2). */
  readonly min?: number;
  /** Rugosité la plus forte, de 0 à 1, au moins `min` (défaut 0,9). */
  readonly max?: number;
  /** Prendre les zones claires pour les plus rugueuses (défaut : les sombres). */
  readonly invert?: boolean;
}

/**
 * Calcule une carte de rugosité (convention glTF : 0 lisse, 1 mat) : la luminance inversée
 * (creux sombres plus rugueux), renforcée par le contraste local (grain), puis étirée de `min`
 * à `max`. Les bords sont repliés.
 *
 * @param image - Image.
 * @param options - Bornes de la rugosité et sens.
 * @returns La carte en niveaux de gris (alpha opaque).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image invalide ou des bornes hors de
 * [0, 1] ou inversées.
 * @example
 * ```ts
 * const roughness = roughnessMapFromImage(texture, { min: 0.4, max: 0.85 });
 * ```
 * @since 0.1.0
 */
export function roughnessMapFromImage(
  image: IPixelBuffer,
  options: IRoughnessMapOptions = {},
): IPixelBuffer {
  assertPixelBuffer(image);
  const { min = 0.2, max = 0.9, invert = false } = options;
  assertInRange(min, "min", { min: 0, max: 1 });
  assertInRange(max, "max", { min: 0, max: 1 });
  assertArgument(max >= min, "max", max, `au moins min (${String(min)})`);
  const luminance = luminanceOf(image);
  const local = gaussianBlur(luminance, image, LOCAL_SIGMA);
  const raw = luminance.map((value, index) => {
    const base = invert ? value : 1 - value;
    return base + LOCAL_WEIGHT * Math.abs(value - realAt(local, index));
  });
  // Boucle plutôt que Math.min(...raw) : l'étalement d'un million de valeurs déborderait la pile.
  let low = Infinity;
  let high = -Infinity;
  for (const value of raw) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  const span = high - low;
  const data = new Uint8ClampedArray(image.data.length);
  for (let index = 0; index < raw.length; index++) {
    const t = span > 0 ? (realAt(raw, index) - low) / span : 0.5;
    const value = Math.round((min + (max - min) * t) * 255);
    const offset = index * 4;
    data[offset] = value;
    data[offset + 1] = value;
    data[offset + 2] = value;
    data[offset + 3] = 255;
  }
  return { data, width: image.width, height: image.height };
}
