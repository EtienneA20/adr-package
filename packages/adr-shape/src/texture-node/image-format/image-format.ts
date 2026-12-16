/**
 * Formats d'image écrits par `/texture-node`. La valeur sert aussi d'extension de fichier.
 *
 * PNG est sans perte ; WebP, plus compact, convient aux textures servies sur le web (avec ou
 * sans perte selon l'option `lossless`).
 *
 * @example
 * ```ts
 * await writeImage(texture, { format: EImageFormat.WEBP, quality: 85 });
 * ```
 * @since 0.1.0
 */
export const EImageFormat = {
  PNG: "png",
  WEBP: "webp",
} as const;

/** Valeur possible de {@link EImageFormat}. */
export type EImageFormat = (typeof EImageFormat)[keyof typeof EImageFormat];
