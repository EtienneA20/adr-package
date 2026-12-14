import { assertArgument, assertFinite, assertPositive } from "../../assert";
import type { IIdOptions } from "../../create";
import type { IReferenceImage } from "../../document";
import { idGeneratorOf } from "../../id";
import { convertLength, ELengthUnit } from "../../units";
import { type IVec2, vec2 } from "../../vector";

/** Nom par défaut d'un calque de référence. */
const DEFAULT_REFERENCE_NAME = "Image de référence";

/** Opacité par défaut d'un calque : l'image reste lisible sous les pièces. */
const DEFAULT_REFERENCE_OPACITY = 0.5;

/**
 * Options de `createReferenceImage` : identifiant et réglages du calque.
 *
 * @example
 * ```ts
 * const options: ICreateReferenceImageOptions = { name: "Croquis", scale: 0.1, opacity: 0.3 };
 * ```
 * @since 0.1.0
 */
export interface ICreateReferenceImageOptions extends IIdOptions {
  /** Identifiant (défaut : produit par `createId`). */
  readonly id?: string;
  /** Nom affiché (défaut « Image de référence »). */
  readonly name?: string;
  /** Coin inférieur gauche dans le document (mm, défaut : origine). */
  readonly position?: IVec2;
  /** Rotation autour du coin inférieur gauche (radians, défaut 0). */
  readonly rotation?: number;
  /** Échelle (mm par pixel, défaut : pixel CSS à 96 ppp, soit 25,4 / 96). */
  readonly scale?: number;
  /** Opacité, de 0 à 1 (défaut 0,5). */
  readonly opacity?: number;
  /** Calque affiché (défaut `true`). */
  readonly visible?: boolean;
  /** Calque verrouillé (défaut `false`). */
  readonly locked?: boolean;
}

/**
 * Réglages numériques d'un calque, contrôlés.
 *
 * @param options - Options de création.
 * @returns La rotation, l'échelle et l'opacité.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si une valeur est invalide.
 */
function settingsOf(
  options: ICreateReferenceImageOptions,
): Pick<IReferenceImage, "rotation" | "scale" | "opacity"> {
  const scale = options.scale ?? convertLength(1, ELengthUnit.PIXEL, ELengthUnit.MILLIMETER);
  assertPositive(scale, "scale");
  const rotation = options.rotation ?? 0;
  assertFinite(rotation, "rotation");
  const opacity = options.opacity ?? DEFAULT_REFERENCE_OPACITY;
  assertArgument(opacity >= 0 && opacity <= 1, "opacity", opacity, "un nombre de 0 à 1");
  return { rotation, scale, opacity };
}

/**
 * Crée un calque d'image de référence (photo, croquis scanné) à placer sous les pièces. Le
 * cœur ne charge jamais l'image : l'application fournit sa source et sa taille en pixels, puis
 * règle l'échelle avec `calibrateReference`.
 *
 * @param source - URL ou data URL de l'image.
 * @param size - Taille de l'image (pixels), strictement positive.
 * @param options - Identifiant et réglages du calque.
 * @returns Le calque.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la taille, l'échelle ou la rotation est
 * invalide, ou si l'opacité n'est pas dans [0, 1].
 * @example
 * ```ts
 * const photo = createReferenceImage("data:image/jpeg;base64,…", { width: 4000, height: 3000 });
 * ```
 * @since 0.1.0
 */
export function createReferenceImage(
  source: string,
  size: { readonly width: number; readonly height: number },
  options: ICreateReferenceImageOptions = {},
): IReferenceImage {
  assertPositive(size.width, "width");
  assertPositive(size.height, "height");
  return {
    id: options.id ?? idGeneratorOf(options)(),
    name: options.name ?? DEFAULT_REFERENCE_NAME,
    source,
    width: size.width,
    height: size.height,
    position: options.position ?? vec2(0, 0),
    ...settingsOf(options),
    visible: options.visible ?? true,
    locked: options.locked ?? false,
  };
}
