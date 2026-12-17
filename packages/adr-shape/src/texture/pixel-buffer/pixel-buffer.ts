/**
 * Image en mémoire : pixels RGBA de 8 bits (4 octets par pixel), lignes de haut en bas. C'est
 * le format d'`ImageData` dans le navigateur et de la sortie brute de `sharp` sous Node : une
 * image passe de l'un à l'autre sans conversion. Les fonctions de `/texture` ne modifient
 * jamais un tampon reçu.
 *
 * @example
 * ```ts
 * const context = canvas.getContext("2d");
 * const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
 * const image: IPixelBuffer = { data, width, height };
 * ```
 * @since 0.1.0
 */
export interface IPixelBuffer {
  /** Pixels RGBA, `width × height × 4` octets. */
  readonly data: Uint8ClampedArray;
  /** Largeur (pixels). */
  readonly width: number;
  /** Hauteur (pixels). */
  readonly height: number;
}
