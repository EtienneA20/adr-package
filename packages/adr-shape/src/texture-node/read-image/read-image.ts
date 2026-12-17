import sharp from "sharp";

import { assertArgument } from "../../assert";
import type { IPixelBuffer } from "../../texture";
import { withImageErrors } from "../image-error";

/**
 * Options de {@link readImage}.
 *
 * @example
 * ```ts
 * const options: IReadImageOptions = { maxPixels: 4096 * 4096 };
 * ```
 * @since 0.1.0
 */
export interface IReadImageOptions {
  /**
   * Nombre maximal de pixels (largeur × hauteur) accepté, pour refuser une image démesurée
   * avant de la décoder. Par défaut, la limite de `sharp` : 268 402 689 (16 383²).
   */
  readonly maxPixels?: number;
}

/**
 * Lit un fichier image (PNG, JPEG, WebP, AVIF, TIFF, GIF, SVG…) et le décode en tampon de
 * pixels RGBA 8 bits, prêt pour les algorithmes de `/texture`.
 *
 * L'image est redressée selon son orientation EXIF, convertie en sRGB, ramenée à 8 bits par
 * canal et dotée d'un canal alpha opaque s'il manque. À utiliser sous Node (script de
 * préparation des textures, serveur) ; dans le navigateur, passer par un `canvas`
 * (`getImageData`).
 *
 * @param input - Chemin du fichier, ou contenu du fichier en mémoire.
 * @param options - Limite de taille.
 * @returns Une promesse du tampon de pixels décodé.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` (promesse rejetée) si `maxPixels` n'est pas un
 * entier strictement positif, ou si le fichier est absent, illisible, d'un format inconnu ou
 * plus grand que `maxPixels`.
 * @example
 * ```ts
 * const photo = await readImage("textures/noyer.jpg", { maxPixels: 4096 * 4096 });
 * const tile = makeSeamless(equalizeLighting(photo));
 * ```
 * @since 0.1.0
 */
export async function readImage(
  input: string | Uint8Array,
  options: IReadImageOptions = {},
): Promise<IPixelBuffer> {
  const { maxPixels } = options;
  if (maxPixels !== undefined) {
    assertArgument(
      Number.isInteger(maxPixels) && maxPixels > 0,
      "maxPixels",
      maxPixels,
      "un entier strictement positif",
    );
  }
  const { data, info } = await withImageErrors("Lecture", () =>
    sharp(input, { limitInputPixels: maxPixels ?? true, autoOrient: true })
      .toColourspace("srgb")
      .ensureAlpha()
      .raw({ depth: "uchar" })
      .toBuffer({ resolveWithObject: true }),
  );
  return { data: new Uint8ClampedArray(data), width: info.width, height: info.height };
}
