import { itemAt } from "../../assert";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer, assertPixelSide } from "../pixel-check";
import { realAt } from "../texel";

/** Contributions des pixels sources à un pixel de destination, sur un axe. */
interface IContribution {
  readonly first: number;
  readonly weights: Float64Array;
}

/**
 * Contributions d'une réduction par moyenne de zone : le pixel de destination i couvre
 * l'intervalle [i·s, (i + 1)·s[ des sources (s = source / destination), chaque source pesant
 * la longueur couverte. Aucune fréquence n'est repliée (pas de crénelage), contrairement à un
 * échantillonnage ponctuel.
 *
 * @param source - Taille source.
 * @param target - Taille de destination, au plus `source`.
 * @returns Les contributions.
 */
function areaContributions(source: number, target: number): IContribution[] {
  const scale = source / target;
  return Array.from({ length: target }, (_, index) => {
    const start = index * scale;
    const end = start + scale;
    const first = Math.floor(start);
    const last = Math.min(source - 1, Math.ceil(end) - 1);
    const weights = new Float64Array(last - first + 1);
    for (let k = first; k <= last; k++) {
      weights[k - first] = (Math.min(end, k + 1) - Math.max(start, k)) / scale;
    }
    return { first, weights };
  });
}

/**
 * Contributions d'un agrandissement bilinéaire : centres de pixels alignés, bords prolongés.
 *
 * @param source - Taille source.
 * @param target - Taille de destination, au moins `source`.
 * @returns Les contributions.
 */
function bilinearContributions(source: number, target: number): IContribution[] {
  return Array.from({ length: target }, (_, index) => {
    const position = Math.min(source - 1, Math.max(0, ((index + 0.5) * source) / target - 0.5));
    const first = Math.min(Math.floor(position), Math.max(0, source - 2));
    const fraction = position - first;
    const weights = source === 1 ? Float64Array.of(1) : Float64Array.of(1 - fraction, fraction);
    return { first, weights };
  });
}

/**
 * Contributions sur un axe : moyenne de zone pour réduire, bilinéaire pour agrandir.
 *
 * @param source - Taille source.
 * @param target - Taille de destination.
 * @returns Les contributions.
 */
function contributions(source: number, target: number): IContribution[] {
  return target <= source
    ? areaContributions(source, target)
    : bilinearContributions(source, target);
}

/**
 * Rééchantillonne une image selon un axe, en nombres réels.
 *
 * @param input - Pixels (4 composantes par pixel).
 * @param size - Largeur et hauteur de l'entrée.
 * @param axis - Contributions de l'axe traité.
 * @param horizontal - Traiter les lignes (sinon les colonnes).
 * @returns Les pixels, l'axe traité à sa nouvelle taille.
 */
function resampleAxis(
  input: Float64Array,
  size: { width: number; height: number },
  axis: readonly IContribution[],
  horizontal: boolean,
): Float64Array {
  const width = horizontal ? axis.length : size.width;
  const height = horizontal ? size.height : axis.length;
  const output = new Float64Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const { first, weights } = itemAt(axis, horizontal ? x : y);
      const target = (y * width + x) * 4;
      const step = horizontal ? 4 : size.width * 4;
      let source = horizontal ? (y * size.width + first) * 4 : (first * size.width + x) * 4;
      let red = 0;
      let green = 0;
      let blue = 0;
      let alpha = 0;
      for (let k = 0; k < weights.length; k++, source += step) {
        const weight = realAt(weights, k);
        red += realAt(input, source) * weight;
        green += realAt(input, source + 1) * weight;
        blue += realAt(input, source + 2) * weight;
        alpha += realAt(input, source + 3) * weight;
      }
      output[target] = red;
      output[target + 1] = green;
      output[target + 2] = blue;
      output[target + 3] = alpha;
    }
  }
  return output;
}

/**
 * Redimensionne une image : réduction par moyenne de zone (sans crénelage), agrandissement
 * bilinéaire, chaque axe traité séparément. Les composantes ne sont pas prémultipliées par
 * l'alpha : prévu pour des textures opaques.
 *
 * @param image - Image.
 * @param width - Nouvelle largeur (pixels).
 * @param height - Nouvelle hauteur (pixels).
 * @returns L'image redimensionnée (nouveau tampon).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image ou une dimension invalide.
 * @example
 * ```ts
 * const small = resizePixels(texture, 512, 512);
 * ```
 * @since 0.1.0
 */
export function resizePixels(image: IPixelBuffer, width: number, height: number): IPixelBuffer {
  assertPixelBuffer(image);
  assertPixelSide(width, "width");
  assertPixelSide(height, "height");
  const rows = resampleAxis(
    Float64Array.from(image.data),
    image,
    contributions(image.width, width),
    true,
  );
  const pixels = resampleAxis(
    rows,
    { width, height: image.height },
    contributions(image.height, height),
    false,
  );
  return { data: Uint8ClampedArray.from(pixels, Math.round), width, height };
}
