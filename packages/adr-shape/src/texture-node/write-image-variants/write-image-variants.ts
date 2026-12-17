import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { assertArgument } from "../../assert";
import { createVariants, type IPixelBuffer } from "../../texture";
import { assertImageFormat, assertQuality, DEFAULT_WEBP_QUALITY } from "../image-check";
import type { EImageFormat } from "../image-format";
import { writeImage } from "../write-image";

/**
 * Options de {@link writeImageVariants}.
 *
 * @example
 * ```ts
 * const options: IWriteImageVariantsOptions = {
 *   directory: "public/textures",
 *   name: "noyer",
 *   sizes: [256, 1024],
 *   format: EImageFormat.WEBP,
 * };
 * ```
 * @since 0.1.0
 */
export interface IWriteImageVariantsOptions {
  /** Dossier de destination, créé s'il n'existe pas. */
  readonly directory: string;
  /** Début du nom des fichiers, sans séparateur de dossier : `<name>-<taille>.<format>`. */
  readonly name: string;
  /** Plus grand côté de chaque variante, en pixels (voir `createVariants`). */
  readonly sizes: readonly number[];
  /** Format des fichiers. */
  readonly format: EImageFormat;
  /** Qualité WebP avec perte, entier de 1 à 100 (80 par défaut) ; ignorée pour PNG. */
  readonly quality?: number;
}

/**
 * Fichier écrit par {@link writeImageVariants}.
 *
 * @example
 * ```ts
 * const [small]: IWrittenImageVariant[] = await writeImageVariants(image, options);
 * console.log(`${small.path} : ${small.bytes} octets`);
 * ```
 * @since 0.1.0
 */
export interface IWrittenImageVariant {
  /** Taille demandée (plus grand côté maximal, en pixels). */
  readonly size: number;
  /** Chemin du fichier écrit. */
  readonly path: string;
  /** Taille du fichier, en octets. */
  readonly bytes: number;
}

/** Nom de fichier sans séparateur de dossier, ni `.` ni `..`. */
const FILE_NAME = /^(?!\.{1,2}$)[^/\\]+$/u;

/**
 * Écrit une image en plusieurs résolutions (`<name>-<taille>.<format>`), par exemple pour
 * servir une texture adaptée à l'écran ou au niveau de détail d'un configurateur 3D.
 *
 * Chaque variante garde les proportions de l'image, son plus grand côté valant au plus la
 * taille demandée (`createVariants` de `/texture`).
 *
 * @param image - Tampon de pixels RGBA 8 bits.
 * @param options - Dossier, nom, tailles, format et qualité.
 * @returns Une promesse des fichiers écrits, dans l'ordre de `sizes`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` (promesse rejetée) pour un nom vide ou contenant
 * un séparateur de dossier, une taille invalide, et dans les cas de {@link writeImage}. Les
 * erreurs du système de fichiers sont propagées telles quelles.
 * @example
 * ```ts
 * const files = await writeImageVariants(tile, {
 *   directory: "public/textures",
 *   name: "noyer",
 *   sizes: [2048, 1024, 512],
 *   format: EImageFormat.WEBP,
 * });
 * // [{ size: 2048, path: "public/textures/noyer-2048.webp", bytes: 412337 }, …]
 * ```
 * @since 0.1.0
 */
export async function writeImageVariants(
  image: IPixelBuffer,
  options: IWriteImageVariantsOptions,
): Promise<readonly IWrittenImageVariant[]> {
  const { directory, name, sizes, format, quality = DEFAULT_WEBP_QUALITY } = options;
  assertArgument(
    FILE_NAME.test(name),
    "name",
    name,
    "un nom de fichier sans séparateur de dossier",
  );
  assertImageFormat(format);
  assertQuality(quality);
  const variants = createVariants(image, sizes);
  await mkdir(directory, { recursive: true });
  return Promise.all(
    variants.map(async (variant) => {
      const path = join(directory, `${name}-${String(variant.size)}.${format}`);
      const bytes = await writeImage(variant.image, { format, quality });
      await writeFile(path, bytes);
      return { size: variant.size, path, bytes: bytes.byteLength };
    }),
  );
}
