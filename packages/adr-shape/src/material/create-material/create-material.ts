import { assertArgument, assertFinite, assertPositive } from "../../assert";
import type { IIdOptions } from "../../create";
import { idGeneratorOf } from "../../id";
import { isHexColor } from "../hex-color";
import type { IMaterial, IMaterialMaps, IMaterialTint } from "../material";
import { EMaterialFinish } from "../material-finish";

/**
 * Valeurs par défaut d'un matériau : gris neutre chaud, surface plutôt diffuse, mate, texture
 * répétée tous les 100 mm.
 */
const MATERIAL_DEFAULTS: Omit<IMaterial, "id"> = {
  name: "Matériau",
  color: "#9a958c",
  maps: {},
  roughness: 0.6,
  metalness: 0,
  finish: EMaterialFinish.MATTE,
  textureSize: 100,
  textureRotation: 0,
  metadata: {},
};

/**
 * Options de `createMaterial` : toutes facultatives. Un `IMaterial` existant en est une, ce qui
 * permet de contrôler un matériau reçu (commande, catalogue).
 *
 * @example
 * ```ts
 * const options: ICreateMaterialOptions = { name: "Laiton", color: "#c9a24a", metalness: 1 };
 * ```
 * @since 0.1.0
 */
export interface ICreateMaterialOptions extends IIdOptions {
  /** Identifiant (défaut : produit par `createId`). */
  readonly id?: string;
  /** Nom affiché (défaut « Matériau »). */
  readonly name?: string;
  /** Couleur de base, `#rgb` ou `#rrggbb` (défaut `#9a958c`). */
  readonly color?: string;
  /** Cartes de texture (défaut : aucune). */
  readonly maps?: IMaterialMaps;
  /** Rugosité, dans [0, 1] (défaut 0,6). */
  readonly roughness?: number;
  /** Métallicité, dans [0, 1] (défaut 0). */
  readonly metalness?: number;
  /** Teinte (défaut : aucune). */
  readonly tint?: IMaterialTint;
  /** Finition (défaut : mat). */
  readonly finish?: EMaterialFinish;
  /** Côté d'une répétition de texture, en mm (défaut 100). */
  readonly textureSize?: number;
  /** Rotation de la texture, en radians (défaut 0). */
  readonly textureRotation?: number;
  /** Métadonnées (défaut : aucune). */
  readonly metadata?: Readonly<Record<string, unknown>>;
}

/**
 * Vérifie qu'une valeur est un nombre de [0, 1].
 *
 * @param value - Valeur.
 * @param name - Nom du paramètre, pour le message.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors de [0, 1].
 */
function assertUnit(value: number, name: string): void {
  assertArgument(value >= 0 && value <= 1, name, value, "un nombre de 0 à 1");
}

/**
 * Vérifie qu'un texte est une couleur `#rgb` ou `#rrggbb`.
 *
 * @param color - Texte.
 * @param name - Nom du paramètre, pour le message.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une autre forme.
 */
function assertColor(color: string, name: string): void {
  assertArgument(isHexColor(color), name, color, "une couleur #rgb ou #rrggbb");
}

/**
 * Crée un matériau, en contrôlant ses valeurs. À utiliser pour décrire un matériau d'un
 * catalogue ou de l'application ; passer un matériau existant le revérifie.
 *
 * @param options - Valeurs du matériau.
 * @returns Le matériau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si une couleur n'est pas `#rgb` ou `#rrggbb`,
 * si la rugosité, la métallicité ou l'intensité de la teinte sort de [0, 1], si `textureSize`
 * n'est pas strictement positif ou si `textureRotation` n'est pas fini.
 * @example
 * ```ts
 * const brass = createMaterial({
 *   id: "laiton",
 *   name: "Laiton",
 *   color: "#c9a24a",
 *   metalness: 1,
 *   roughness: 0.3,
 *   finish: EMaterialFinish.SATIN,
 * });
 * ```
 * @since 0.1.0
 */
export function createMaterial(options: ICreateMaterialOptions = {}): IMaterial {
  const { id, createId, ...values } = options;
  const material: IMaterial = {
    id: id ?? (createId ?? idGeneratorOf({}))(),
    ...MATERIAL_DEFAULTS,
    ...values,
  };
  assertMaterialValues(material);
  return material;
}

/**
 * Contrôle les valeurs d'un matériau complété par ses défauts.
 *
 * @param material - Matériau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` à la première valeur invalide.
 */
function assertMaterialValues(material: IMaterial): void {
  assertColor(material.color, "color");
  assertUnit(material.roughness, "roughness");
  assertUnit(material.metalness, "metalness");
  assertPositive(material.textureSize, "textureSize");
  assertFinite(material.textureRotation, "textureRotation");
  if (material.tint !== undefined) {
    assertColor(material.tint.color, "tint.color");
    assertUnit(material.tint.intensity, "tint.intensity");
  }
}
