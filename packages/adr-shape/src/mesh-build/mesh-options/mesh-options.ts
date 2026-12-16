import type { PartVolume } from "../../volume";

/**
 * Réglages du maillage d'une pièce : précision, densité, épaisseur minimale, arêtes vives,
 * finesse d'un loft et volume par défaut.
 *
 * @example
 * ```ts
 * const preview: IMeshOptions = { tolerance: 0.2, maxEdgeLength: 20 };
 * const fabrication: IMeshOptions = { tolerance: 0.01, profileEdgeLength: 0.2 };
 * ```
 * @since 0.1.0
 */
export interface IMeshOptions {
  /** Écart toléré entre la surface vraie et le maillage, contour aplati compris (mm, défaut 0,1). */
  readonly tolerance?: number;
  /** Plus longue arête du maillage (mm, défaut : un quarantième de la diagonale de la pièce). */
  readonly maxEdgeLength?: number;
  /** Plus courte arête créée pour suivre un profil de bord (mm, défaut 1). */
  readonly profileEdgeLength?: number;
  /** Épaisseur plancher : un profil plus profond est borné (mm, défaut `DEFAULT_MIN_THICKNESS`). */
  readonly minThickness?: number;
  /** Angle au-delà duquel deux faces voisines gardent une arête vive (radians, défaut π/6). */
  readonly creaseAngle?: number;
  /** Nombre de stations le long de l'axe d'un loft (défaut 48). */
  readonly loftStations?: number;
  /** Nombre de points de chaque section d'un loft (défaut 64). */
  readonly sectionSamples?: number;
  /** Volume d'une pièce qui n'en a pas (défaut : plaque de 3 mm). */
  readonly defaultVolume?: PartVolume;
  /** Nombre maximal de sommets du plan d'une pièce (défaut 1 000 000). */
  readonly maxVertices?: number;
}
