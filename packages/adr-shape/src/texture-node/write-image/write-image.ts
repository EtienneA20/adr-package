import sharp from "sharp";

import type { IPixelBuffer } from "../../texture";
import {
  assertImageFormat,
  assertQuality,
  assertRawImage,
  DEFAULT_WEBP_QUALITY,
} from "../image-check";
import { withImageErrors } from "../image-error";
import { EImageFormat } from "../image-format";

/**
 * Options de {@link writeImage}.
 *
 * @example
 * ```ts
 * const options: IWriteImageOptions = { format: EImageFormat.WEBP, quality: 85 };
 * ```
 * @since 0.1.0
 */
export interface IWriteImageOptions {
  /** Format du fichier produit. */
  readonly format: EImageFormat;
  /** Qualité WebP avec perte, entier de 1 à 100 (80 par défaut) ; ignorée pour PNG. */
  readonly quality?: number;
  /** WebP sans perte (`false` par défaut) ; PNG est toujours sans perte. */
  readonly lossless?: boolean;
}

/**
 * Encode un tampon de pixels en PNG ou en WebP, en mémoire.
 *
 * À utiliser pour servir une texture produite par `/texture` sans passer par le disque (réponse
 * HTTP, stockage objet) ; {@link writeImageFile} écrit directement un fichier.
 *
 * @param image - Tampon de pixels RGBA 8 bits.
 * @param options - Format et compression.
 * @returns Une promesse du contenu du fichier encodé.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` (promesse rejetée) pour un tampon incohérent, un
 * format inconnu, une qualité hors des entiers de 1 à 100, ou si l'encodage échoue (WebP est
 * limité à 16 383 pixels de côté).
 * @example
 * ```ts
 * const bytes = await writeImage(texture, { format: EImageFormat.WEBP, quality: 85 });
 * ```
 * @since 0.1.0
 */
export async function writeImage(
  image: IPixelBuffer,
  options: IWriteImageOptions,
): Promise<Uint8Array> {
  const { format, quality = DEFAULT_WEBP_QUALITY, lossless = false } = options;
  assertRawImage(image);
  assertImageFormat(format);
  assertQuality(quality);
  const { data, width, height } = image;
  const buffer = await withImageErrors("Encodage", () => {
    const raw = sharp(data, { raw: { width, height, channels: 4 } });
    const encoder = format === EImageFormat.PNG ? raw.png() : raw.webp({ quality, lossless });
    return encoder.toBuffer();
  });
  return new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
}
