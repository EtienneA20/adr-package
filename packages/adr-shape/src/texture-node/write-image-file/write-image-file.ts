import { writeFile } from "node:fs/promises";
import { extname } from "node:path";

import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPixelBuffer } from "../../texture";
import { EImageFormat } from "../image-format";
import { writeImage } from "../write-image";

/**
 * Options de {@link writeImageFile}.
 *
 * @example
 * ```ts
 * const options: IWriteImageFileOptions = { lossless: true };
 * ```
 * @since 0.1.0
 */
export interface IWriteImageFileOptions {
  /** Qualité WebP avec perte, entier de 1 à 100 (80 par défaut) ; ignorée pour PNG. */
  readonly quality?: number;
  /** WebP sans perte (`false` par défaut) ; PNG est toujours sans perte. */
  readonly lossless?: boolean;
}

const FORMAT_OF_EXTENSION: ReadonlyMap<string, EImageFormat> = new Map([
  [".png", EImageFormat.PNG],
  [".webp", EImageFormat.WEBP],
]);

/**
 * Encode un tampon de pixels et l'écrit dans un fichier, au format donné par l'extension
 * (`.png` ou `.webp`, sans distinction de casse).
 *
 * Le dossier doit exister (voir {@link writeImageVariants}, qui le crée).
 *
 * @param image - Tampon de pixels RGBA 8 bits.
 * @param path - Chemin du fichier écrit (remplacé s'il existe).
 * @param options - Compression.
 * @returns Une promesse résolue une fois le fichier écrit.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` (promesse rejetée) pour une extension autre que
 * `.png` ou `.webp`, et dans les cas de {@link writeImage}. Les erreurs du système de fichiers
 * (dossier absent, droits) sont propagées telles quelles.
 * @example
 * ```ts
 * await writeImageFile(normalMapFromImage(tile), "public/textures/noyer-normal.webp");
 * ```
 * @since 0.1.0
 */
export async function writeImageFile(
  image: IPixelBuffer,
  path: string,
  options: IWriteImageFileOptions = {},
): Promise<void> {
  const format = FORMAT_OF_EXTENSION.get(extname(path).toLowerCase());
  if (format === undefined) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `« path » doit se terminer par .png ou .webp (reçu : ${path}).`,
      { name: "path", value: path },
    );
  }
  await writeFile(path, await writeImage(image, { ...options, format }));
}
