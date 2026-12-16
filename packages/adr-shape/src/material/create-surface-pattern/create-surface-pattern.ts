import { assertArgument, assertFinite, assertPositive } from "../../assert";
import type { IIdOptions } from "../../create";
import { idGeneratorOf } from "../../id";
import type { ISurfacePattern } from "../surface-pattern";
import { ESurfaceZone, type PatternZone } from "../surface-zone";

/** Zones qu'un motif peut couvrir. */
const PATTERN_ZONES: ReadonlySet<string> = new Set<PatternZone>([
  ESurfaceZone.TOP,
  ESurfaceZone.BOTTOM,
  ESurfaceZone.SIDE,
]);

/** Largeur par défaut de la bande d'un motif sur les faces (mm). */
const DEFAULT_PATTERN_WIDTH = 5;

/**
 * Options de `createSurfacePattern`. Un `ISurfacePattern` existant en est une.
 *
 * @example
 * ```ts
 * const options: ICreateSurfacePatternOptions = { step: 2, normalMap: "/textures/strie-n.webp" };
 * ```
 * @since 0.1.0
 */
export interface ICreateSurfacePatternOptions extends IIdOptions {
  /** Identifiant (défaut : produit par `createId`). */
  readonly id?: string;
  /** Plages de bord (défaut : tout le pourtour). */
  readonly edgeRanges?: readonly string[];
  /** Zones couvertes (défaut : face haute). */
  readonly zones?: readonly PatternZone[];
  /** Largeur de la bande sur les faces, en mm (défaut 5). */
  readonly width?: number;
  /** Période le long du bord, en mm. */
  readonly step: number;
  /** Décalage le long du bord, en mm (défaut 0). */
  readonly offset?: number;
  /** Carte de normales d'une période (URL ou data URL). */
  readonly normalMap: string;
  /** Intensité du relief (défaut 1). */
  readonly strength?: number;
  /** Matériau de la bande (défaut : celui de la zone recouverte). */
  readonly materialId?: string;
}

/**
 * Vérifie les zones d'un motif : au moins une, connues, sans doublon.
 *
 * @param zones - Zones.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` sinon.
 */
function assertZones(zones: readonly PatternZone[]): void {
  const valid =
    zones.length > 0 &&
    new Set(zones).size === zones.length &&
    zones.every((zone) => PATTERN_ZONES.has(zone));
  assertArgument(valid, "zones", zones.join(", "), "des zones top, bottom ou side, sans doublon");
}

/**
 * Crée un motif de surface, en contrôlant ses valeurs. À utiliser pour décrire une gravure,
 * des stries ou un guillochage le long d'un bord ; passer un motif existant le revérifie.
 *
 * @param options - Valeurs du motif.
 * @returns Le motif.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la période ou la largeur n'est pas
 * strictement positive, si l'intensité est négative, si le décalage n'est pas fini, si la carte
 * de normales est vide ou si les zones sont vides, inconnues ou répétées.
 * @example
 * ```ts
 * const grooves = createSurfacePattern({
 *   id: "stries",
 *   edgeRanges: ["dos"],
 *   zones: [ESurfaceZone.SIDE],
 *   step: 2,
 *   normalMap: "/textures/strie-n.webp",
 * });
 * ```
 * @since 0.1.0
 */
export function createSurfacePattern(options: ICreateSurfacePatternOptions): ISurfacePattern {
  const zones = options.zones ?? [ESurfaceZone.TOP];
  const width = options.width ?? DEFAULT_PATTERN_WIDTH;
  const offset = options.offset ?? 0;
  const strength = options.strength ?? 1;
  assertZones(zones);
  assertPositive(width, "width");
  assertPositive(options.step, "step");
  assertFinite(offset, "offset");
  assertArgument(
    strength >= 0 && Number.isFinite(strength),
    "strength",
    strength,
    "un nombre positif ou nul",
  );
  assertArgument(options.normalMap.length > 0, "normalMap", options.normalMap, "une URL non vide");
  return {
    id: options.id ?? idGeneratorOf(options)(),
    ...(options.edgeRanges === undefined ? {} : { edgeRanges: options.edgeRanges }),
    zones,
    width,
    step: options.step,
    offset,
    normalMap: options.normalMap,
    strength,
    ...(options.materialId === undefined ? {} : { materialId: options.materialId }),
  };
}
