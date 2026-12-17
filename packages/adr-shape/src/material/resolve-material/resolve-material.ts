import { formatHexColor, linearToSrgb, parseHexColor, srgbToLinear } from "../hex-color";
import type { IMaterial, IMaterialMaps } from "../material";
import { EMaterialFinish } from "../material-finish";

/**
 * Paramètres effectifs d'un matériau, prêts pour un moteur de rendu (three.js, canevas 2D) :
 * couleur teintée, rugosité et vernis issus de la finition.
 *
 * @example
 * ```ts
 * const { color, clearcoat } = resolveMaterial(walnut);
 * ```
 * @since 0.1.0
 */
export interface IResolvedMaterial {
  /** Couleur de base teintée, `#rrggbb`. */
  readonly color: string;
  /** Rugosité, dans [0, 1]. */
  readonly roughness: number;
  /** Métallicité, dans [0, 1]. */
  readonly metalness: number;
  /** Intensité du vernis, dans [0, 1]. */
  readonly clearcoat: number;
  /** Rugosité du vernis, dans [0, 1]. */
  readonly clearcoatRoughness: number;
  /** Cartes de texture. */
  readonly maps: IMaterialMaps;
  /** Côté d'une répétition de texture (mm). */
  readonly textureSize: number;
  /** Rotation de la texture (radians). */
  readonly textureRotation: number;
}

/** Rugosité minimale d'une finition mate. */
const MATTE_MIN_ROUGHNESS = 0.7;

/** Vernis de chaque finition : intensité et rugosité. */
const FINISH_COATS: Readonly<
  Record<EMaterialFinish, { readonly clearcoat: number; readonly clearcoatRoughness: number }>
> = {
  [EMaterialFinish.MATTE]: { clearcoat: 0, clearcoatRoughness: 0 },
  [EMaterialFinish.SATIN]: { clearcoat: 0.6, clearcoatRoughness: 0.35 },
  [EMaterialFinish.GLOSS]: { clearcoat: 1, clearcoatRoughness: 0.05 },
};

/**
 * Couleur teintée : en lumière linéaire, chaque composante est multipliée par
 * `1 - k + k · teinte` (k : intensité), comme un filtre coloré posé sur la surface.
 *
 * @param material - Matériau.
 * @returns La couleur `#rrggbb`.
 */
function tintedColor({ color, tint }: IMaterial): string {
  const base = parseHexColor(color);
  if (tint === undefined) return formatHexColor(base);
  const [red, green, blue] = base;
  const [tintRed, tintGreen, tintBlue] = parseHexColor(tint.color);
  const mix = (value: number, filter: number): number =>
    linearToSrgb(
      srgbToLinear(value) * (1 - tint.intensity + tint.intensity * srgbToLinear(filter)),
    );
  return formatHexColor([mix(red, tintRed), mix(green, tintGreen), mix(blue, tintBlue)]);
}

/**
 * Calcule les paramètres effectifs d'un matériau : la teinte est appliquée à la couleur de
 * base (en lumière linéaire), la finition règle le vernis (mat : aucun, rugosité d'au moins 0,7 ;
 * satiné : 0,6 de rugosité 0,35 ; brillant : 1 de rugosité 0,05). La 2D et la 3D s'en servent
 * pour un rendu cohérent.
 *
 * @param material - Matériau.
 * @returns Les paramètres effectifs.
 * @example
 * ```ts
 * const resolved = resolveMaterial(
 *   createMaterial({ color: "#c08040", tint: { color: "#404040", intensity: 0.5 } }),
 * );
 * resolved.color; // couleur assombrie
 * ```
 * @since 0.1.0
 */
export function resolveMaterial(material: IMaterial): IResolvedMaterial {
  const matte = material.finish === EMaterialFinish.MATTE;
  return {
    color: tintedColor(material),
    roughness: matte ? Math.max(material.roughness, MATTE_MIN_ROUGHNESS) : material.roughness,
    metalness: material.metalness,
    ...FINISH_COATS[material.finish],
    maps: material.maps,
    textureSize: material.textureSize,
    textureRotation: material.textureRotation,
  };
}
