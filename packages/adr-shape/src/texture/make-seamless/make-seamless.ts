import { assertArgument } from "../../assert";
import type { IPixelBuffer } from "../pixel-buffer";
import { assertPixelBuffer } from "../pixel-check";
import { byteAt, realAt } from "../texel";

/**
 * Courbe de fondu (lissage d'Hermite) : 0 en 0, 1 en 1, tangentes nulles aux deux bouts.
 *
 * @param t - Position, de 0 à 1.
 * @returns La valeur.
 */
function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Poids de l'image décalée sur un axe : 1 au bord de la tuile, 0 au-delà de la zone de fondu.
 *
 * @param position - Position du pixel.
 * @param length - Longueur de l'axe.
 * @param band - Largeur de la zone de fondu (pixels).
 * @returns Le poids.
 */
function edgeWeight(position: number, length: number, band: number): number {
  const distance = Math.min(position, length - 1 - position);
  return 1 - smoothstep(Math.min(1, distance / band));
}

/**
 * Options de `makeSeamless`.
 *
 * @example
 * ```ts
 * const options: IMakeSeamlessOptions = { blend: 0.2 };
 * ```
 * @since 0.1.0
 */
export interface IMakeSeamlessOptions {
  /** Largeur du fondu, fraction de la taille, dans ]0, 0,5] (défaut 0,25). */
  readonly blend?: number;
}

/**
 * Rend une image raccordable (répétable sans couture visible) par décalage et fondu
 * (« offset and cross-fade ») : l'image décalée d'une demi-tuile, continue à travers les bords
 * puisque ses bords viennent du centre de l'originale, remplace l'originale près des bords ;
 * l'originale reste au centre, là où l'image décalée a ses coutures. Le passage de l'une à
 * l'autre se fait sur `blend` de la taille, avec une courbe lisse.
 *
 * @param image - Image.
 * @param options - `blend` : largeur du fondu, fraction de la taille (dans ]0, 0,5], défaut 0,25).
 * @returns L'image raccordable (nouveau tampon, mêmes dimensions).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une image invalide ou un `blend` hors bornes.
 * @example
 * ```ts
 * const tile = makeSeamless(photo, { blend: 0.2 });
 * ```
 * @since 0.1.0
 */
export function makeSeamless(
  image: IPixelBuffer,
  options: IMakeSeamlessOptions = {},
): IPixelBuffer {
  assertPixelBuffer(image);
  const { blend = 0.25 } = options;
  assertArgument(blend > 0 && blend <= 0.5, "blend", blend, "un nombre dans ]0, 0,5]");
  const { width, height, data: source } = image;
  const data = new Uint8ClampedArray(source.length);
  const halfX = Math.floor(width / 2);
  const halfY = Math.floor(height / 2);
  const weightsX = Float64Array.from({ length: width }, (_, x) =>
    edgeWeight(x, width, Math.max(1, blend * width)),
  );
  for (let y = 0; y < height; y++) {
    const weightY = edgeWeight(y, height, Math.max(1, blend * height));
    const shiftedRow = ((y + halfY) % height) * width;
    for (let x = 0; x < width; x++) {
      const weight = Math.max(weightY, realAt(weightsX, x));
      const own = (y * width + x) * 4;
      const shifted = (shiftedRow + ((x + halfX) % width)) * 4;
      for (let channel = 0; channel < 4; channel++) {
        const a = byteAt(source, own + channel);
        data[own + channel] = a + (byteAt(source, shifted + channel) - a) * weight;
      }
    }
  }
  return { data, width, height };
}
