import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Réglages de l'export PNG.
 *
 * @example
 * ```ts
 * const png: IPngExportOptions = { width: 1600, background: "#ffffff" };
 * ```
 * @since 0.1.0
 */
export interface IPngExportOptions {
  /** Largeur de l'image (px) ; prioritaire sur `density`. */
  readonly width?: number;
  /** Densité (pixels par mm, défaut 4, soit environ 100 dpi). */
  readonly density?: number;
  /** Fond (couleur CSS) ; transparent par défaut. */
  readonly background?: string;
}

/** Densité par défaut (px / mm). */
const DEFAULT_DENSITY = 4;
/** Côté maximal de l'image (px) : limite courante des canevas des navigateurs. */
const MAX_SIDE = 8192;

/**
 * Taille d'un SVG exporté, lue sur ses attributs `width` et `height` en mm.
 *
 * @param svg - Texte SVG produit par `exportSvg`.
 * @returns Largeur et hauteur (mm).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la taille est absente ou nulle.
 */
function svgSize(svg: string): { readonly width: number; readonly height: number } {
  const match = /<svg[^>]*\swidth="([\d.]+)mm"[^>]*\sheight="([\d.]+)mm"/.exec(svg);
  const [width, height] = [Number(match?.[1]), Number(match?.[2])];
  if (!(width > 0 && height > 0)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "Le dessin est vide : rien à exporter.",
      {
        name: "document",
      },
    );
  }
  return { width, height };
}

/**
 * Dimensions de l'image en pixels, sans dépasser le côté maximal (réduction proportionnelle).
 *
 * @param svg - Texte SVG.
 * @param options - Réglages.
 * @returns Largeur et hauteur (px).
 */
function pixelSize(svg: string, options: IPngExportOptions): [number, number] {
  const size = svgSize(svg);
  const scale = (options.width ?? size.width * (options.density ?? DEFAULT_DENSITY)) / size.width;
  const fit = Math.min(1, MAX_SIDE / (Math.max(size.width, size.height) * scale));
  return [
    Math.max(1, Math.round(size.width * scale * fit)),
    Math.max(1, Math.round(size.height * scale * fit)),
  ];
}

/**
 * Charge une image depuis une URL.
 *
 * @param url - URL.
 * @returns L'image chargée.
 */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      resolve(image);
    };
    image.onerror = () => {
      reject(new Error("Le dessin n'a pas pu être rastérisé."));
    };
    image.src = url;
  });
}

/**
 * Rastérise un SVG exporté (`exportSvg`) en PNG, dans le navigateur : l'image est dessinée sur
 * un canevas à la densité demandée (D-059), indépendamment de la vue de l'éditeur.
 *
 * @param svg - Texte SVG, dimensionné en mm.
 * @param options - Largeur ou densité, fond.
 * @returns Le fichier PNG.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le dessin est vide.
 * @internal
 */
export async function svgToPng(svg: string, options: IPngExportOptions = {}): Promise<Blob> {
  const [width, height] = pixelSize(svg, options);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const image = await loadImage(url);
    const canvas = window.document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (context === null) throw new Error("Canevas 2D indisponible.");
    if (options.background !== undefined) {
      context.fillStyle = options.background;
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(image, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("L'image PNG n'a pas pu être produite."));
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
