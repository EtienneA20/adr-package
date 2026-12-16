import type { IPixelBuffer } from "../../texture";

/**
 * Image de test dont chaque pixel est calculé.
 *
 * @param width - Largeur.
 * @param height - Hauteur.
 * @param pixel - Couleur RGBA d'un pixel.
 * @returns L'image.
 * @example
 * ```ts
 * const gradient = pixelImage(4, 1, (x) => [x * 60, 0, 0, 255]);
 * ```
 */
export function pixelImage(
  width: number,
  height: number,
  pixel: (x: number, y: number) => readonly [number, number, number, number],
): IPixelBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) data.set(pixel(x, y), (y * width + x) * 4);
  }
  return { data, width, height };
}

/**
 * Pixel d'une image.
 *
 * @param image - Image.
 * @param x - Colonne.
 * @param y - Rangée.
 * @returns Ses composantes RGBA.
 * @example
 * ```ts
 * pixelAt(image, 0, 0); // [255, 0, 0, 255]
 * ```
 */
export function pixelAt(image: IPixelBuffer, x: number, y: number): number[] {
  const offset = (y * image.width + x) * 4;
  return [...image.data.subarray(offset, offset + 4)];
}

/**
 * Bruit pseudo-aléatoire déterministe (générateur congruentiel linéaire), en niveaux de gris.
 *
 * @param width - Largeur.
 * @param height - Hauteur.
 * @param seed - Graine.
 * @returns L'image.
 * @example
 * ```ts
 * const grain = noiseImage(64, 64, 7);
 * ```
 */
export function noiseImage(width: number, height: number, seed = 1): IPixelBuffer {
  let state = seed;
  return pixelImage(width, height, () => {
    state = (state * 1_103_515_245 + 12_345) % 2 ** 31;
    const value = state % 256;
    return [value, value, value, 255];
  });
}
