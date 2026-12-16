import type { EMaterialFinish } from "../material-finish";

/**
 * Cartes de texture d'un matériau : URL ou data URL, chargées par l'application (le cœur
 * n'accède jamais au réseau). Toutes facultatives.
 *
 * @example
 * ```ts
 * const maps: IMaterialMaps = { color: "/textures/noyer.webp", normal: "/textures/noyer-n.webp" };
 * ```
 * @since 0.1.0
 */
export interface IMaterialMaps {
  /** Couleur (albédo), en sRGB. */
  readonly color?: string;
  /** Normales, convention OpenGL (y vers le haut). */
  readonly normal?: string;
  /** Rugosité (canal vert, comme glTF). */
  readonly roughness?: string;
  /** Métallicité (canal bleu, comme glTF). */
  readonly metalness?: string;
}

/**
 * Teinte : couleur multipliée à la couleur de base (et à la carte de couleur), comme une lasure
 * sur du bois. L'intensité va de 0 (aucune teinte) à 1 (teinte pleine).
 *
 * @example
 * ```ts
 * const stain: IMaterialTint = { color: "#7a4a2a", intensity: 0.6 };
 * ```
 * @since 0.1.0
 */
export interface IMaterialTint {
  /** Couleur de la teinte, `#rgb` ou `#rrggbb`. */
  readonly color: string;
  /** Intensité, dans [0, 1]. */
  readonly intensity: number;
}

/**
 * Matériau, indépendant du moteur de rendu : couleur et cartes, paramètres physiques (rugosité,
 * métallicité), teinte, finition et échelle réelle de la texture. Il est embarqué dans le
 * document (`IShapeDocument.materials`) et désigné par son identifiant. Le créer avec
 * `createMaterial`, qui contrôle ses valeurs.
 *
 * @example
 * ```ts
 * const walnut: IMaterial = createMaterial({
 *   id: "noyer",
 *   name: "Noyer",
 *   color: "#6b4a32",
 *   maps: { color: "/textures/noyer.webp" },
 *   textureSize: 300,
 * });
 * ```
 * @since 0.1.0
 */
export interface IMaterial {
  /** Identifiant, unique dans le document. */
  readonly id: string;
  /** Nom affiché. */
  readonly name: string;
  /** Couleur de base, `#rgb` ou `#rrggbb` (multipliée à la carte de couleur si elle existe). */
  readonly color: string;
  /** Cartes de texture. */
  readonly maps: IMaterialMaps;
  /** Rugosité, dans [0, 1] (0 : miroir). */
  readonly roughness: number;
  /** Métallicité, dans [0, 1]. */
  readonly metalness: number;
  /** Teinte ; absente : aucune. */
  readonly tint?: IMaterialTint;
  /** Finition. */
  readonly finish: EMaterialFinish;
  /** Côté d'une répétition de la texture, en mm (strictement positif). */
  readonly textureSize: number;
  /** Rotation de la texture, en radians. */
  readonly textureRotation: number;
  /** Métadonnées de l'application (valeurs JSON uniquement). */
  readonly metadata: Readonly<Record<string, unknown>>;
}
