import { assertArgument, assertPositive } from "../../assert";
import { DEFAULT_MIN_THICKNESS } from "../../units";
import { createExtrusion, type PartVolume } from "../../volume";
import type { IMeshOptions } from "../mesh-options";

/**
 * Tolérance par défaut du maillage (mm) : invisible à l'écran pour une pièce de quelques
 * centimètres, et compatible avec le budget de temps du maillage (D-047).
 */
const DEFAULT_MESH_TOLERANCE = 0.1;

/** Plus courte arête par défaut pour suivre un profil (mm). */
const DEFAULT_PROFILE_EDGE_LENGTH = 1;

/** Part de la diagonale de la pièce donnée par défaut à la plus longue arête. */
const DEFAULT_EDGE_SHARE = 1 / 40;

/**
 * Réglages du maillage, valeurs par défaut appliquées et contrôlées.
 *
 * @internal
 */
export interface IResolvedMeshOptions {
  /** Tolérance (mm). */
  readonly tolerance: number;
  /** Plus longue arête (mm). */
  readonly maxEdgeLength: number;
  /** Plus courte arête de profil (mm). */
  readonly profileEdgeLength: number;
  /** Épaisseur plancher (mm). */
  readonly minThickness: number;
  /** Angle des arêtes vives (radians). */
  readonly creaseAngle: number;
  /** Stations d'un loft. */
  readonly loftStations: number;
  /** Points par section. */
  readonly sectionSamples: number;
  /** Volume par défaut. */
  readonly defaultVolume: PartVolume;
  /** Nombre maximal de sommets. */
  readonly maxVertices: number;
}

/**
 * Applique les valeurs par défaut des réglages et les contrôle.
 *
 * @param options - Réglages reçus.
 * @param diagonal - Diagonale de la boîte englobante de la pièce (mm).
 * @returns Les réglages complets.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un réglage est hors de son domaine.
 * @internal
 */
export function resolveMeshOptions(options: IMeshOptions, diagonal: number): IResolvedMeshOptions {
  const resolved: IResolvedMeshOptions = {
    tolerance: DEFAULT_MESH_TOLERANCE,
    maxEdgeLength: Math.max(diagonal * DEFAULT_EDGE_SHARE, DEFAULT_PROFILE_EDGE_LENGTH),
    profileEdgeLength: DEFAULT_PROFILE_EDGE_LENGTH,
    minThickness: DEFAULT_MIN_THICKNESS,
    creaseAngle: Math.PI / 6,
    loftStations: 48,
    sectionSamples: 64,
    defaultVolume: createExtrusion(3),
    maxVertices: 1_000_000,
    ...options,
  };
  for (const name of ["tolerance", "maxEdgeLength", "profileEdgeLength", "minThickness"] as const) {
    assertPositive(resolved[name], name);
  }
  const { creaseAngle, loftStations, sectionSamples, maxVertices } = resolved;
  assertArgument(
    creaseAngle >= 0 && creaseAngle <= Math.PI,
    "creaseAngle",
    creaseAngle,
    "un angle de 0 à π",
  );
  assertArgument(
    Number.isInteger(loftStations) && loftStations >= 2,
    "loftStations",
    loftStations,
    "un entier ≥ 2",
  );
  assertArgument(
    Number.isInteger(sectionSamples) && sectionSamples >= 3,
    "sectionSamples",
    sectionSamples,
    "un entier ≥ 3",
  );
  assertArgument(
    Number.isInteger(maxVertices) && maxVertices >= 3,
    "maxVertices",
    maxVertices,
    "un entier ≥ 3",
  );
  return resolved;
}
