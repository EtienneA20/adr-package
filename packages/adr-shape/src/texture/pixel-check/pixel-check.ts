import { assertArgument } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPixelBuffer } from "../pixel-buffer";

/**
 * Plus grand côté accepté (pixels) : 16 384, la limite des textures des cartes graphiques
 * courantes ; au-delà, un tampon RGBA dépasserait 1 Go.
 *
 * @internal
 */
export const MAX_PIXEL_SIDE = 16_384;

/**
 * Vérifie une dimension d'image : entier de 1 à {@link MAX_PIXEL_SIDE}.
 *
 * @param value - Dimension.
 * @param name - Nom du paramètre.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` sinon.
 * @internal
 */
export function assertPixelSide(value: number, name: string): void {
  assertArgument(
    Number.isInteger(value) && value >= 1 && value <= MAX_PIXEL_SIDE,
    name,
    value,
    `un entier de 1 à ${String(MAX_PIXEL_SIDE)}`,
  );
}

/**
 * Vérifie un tampon de pixels : dimensions valides et `width × height × 4` octets.
 *
 * @param image - Tampon.
 * @param name - Nom du paramètre.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour des dimensions invalides ou une taille de
 * données incohérente.
 * @internal
 */
export function assertPixelBuffer(image: IPixelBuffer, name = "image"): void {
  assertPixelSide(image.width, `${name}.width`);
  assertPixelSide(image.height, `${name}.height`);
  const expected = image.width * image.height * 4;
  if (!(image.data instanceof Uint8ClampedArray) || image.data.length !== expected) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `« ${name}.data » doit contenir ${String(expected)} octets RGBA (${String(image.width)} × ${String(image.height)} × 4).`,
      { name: `${name}.data`, expected, length: image.data.length },
    );
  }
}

/**
 * Vérifie un nombre dans un intervalle fermé.
 *
 * @param value - Valeur.
 * @param name - Nom du paramètre.
 * @param range - Bornes comprises (`min`, `max`).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors de l'intervalle.
 * @internal
 */
export function assertInRange(
  value: number,
  name: string,
  range: { readonly min: number; readonly max: number },
): void {
  const { min, max } = range;
  assertArgument(
    Number.isFinite(value) && value >= min && value <= max,
    name,
    value,
    `un nombre dans [${String(min)}, ${String(max)}]`,
  );
}
