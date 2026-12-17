import { assertArgument } from "../../assert";
import type { IPixelBuffer } from "../../texture";
import { EImageFormat } from "../image-format";

/** Qualité WebP par défaut, celle de `sharp`. */
export const DEFAULT_WEBP_QUALITY = 80;

const FORMATS: ReadonlySet<string> = new Set(Object.values(EImageFormat));

/**
 * Vérifie un tampon de pixels avant de le confier à `sharp`.
 *
 * Les contrôles de `/texture` sont privés à leur catégorie : ce contrôle minimal (dimensions
 * entières positives, quatre octets par pixel) évite qu'un tampon incohérent n'arrive à `sharp`,
 * dont le message serait en anglais.
 *
 * @param image - Tampon de pixels.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si les dimensions ou la taille sont incohérentes.
 * @internal
 */
export function assertRawImage(image: IPixelBuffer): void {
  const { data, width, height } = image;
  assertArgument(
    Number.isInteger(width) && width > 0,
    "width",
    width,
    "un entier strictement positif",
  );
  assertArgument(
    Number.isInteger(height) && height > 0,
    "height",
    height,
    "un entier strictement positif",
  );
  assertArgument(
    data.length === width * height * 4,
    "data.length",
    data.length,
    `égal à largeur × hauteur × 4 (${String(width * height * 4)})`,
  );
}

/**
 * Vérifie un format d'image.
 *
 * @param format - Format reçu.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour un format inconnu.
 * @internal
 */
export function assertImageFormat(format: string): void {
  assertArgument(FORMATS.has(format), "format", format, "« png » ou « webp »");
}

/**
 * Vérifie une qualité de compression WebP.
 *
 * @param quality - Qualité reçue.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors des entiers de 1 à 100.
 * @internal
 */
export function assertQuality(quality: number): void {
  assertArgument(
    Number.isInteger(quality) && quality >= 1 && quality <= 100,
    "quality",
    quality,
    "un entier de 1 à 100",
  );
}
