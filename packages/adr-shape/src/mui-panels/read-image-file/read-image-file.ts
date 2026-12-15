/**
 * Image choisie par l'utilisateur, prête à devenir un calque de référence.
 *
 * @example
 * ```ts
 * const image: IImageFile = { source: "data:image/png;base64,…", width: 800, height: 600 };
 * ```
 * @since 0.1.0
 */
export interface IImageFile {
  /** URL ou data URL de l'image. */
  readonly source: string;
  /** Largeur en pixels. */
  readonly width: number;
  /** Hauteur en pixels. */
  readonly height: number;
}

/**
 * Lit un fichier image en data URL et mesure sa taille (le calque garde l'image dans le
 * document, qui reste ainsi autonome une fois sérialisé).
 *
 * @param file - Fichier choisi.
 * @returns L'image et sa taille en pixels.
 * @throws {@link Error} Si le fichier ne se lit pas ou n'est pas une image.
 * @internal
 */
export async function readImageFile(file: File): Promise<IImageFile> {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = () => {
      reject(new Error(`Lecture impossible du fichier « ${file.name} ».`));
    };
    reader.readAsDataURL(file);
  });
  return new Promise<IImageFile>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      resolve({ source, width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      reject(new Error(`Le fichier « ${file.name} » n'est pas une image lisible.`));
    };
    image.src = source;
  });
}
