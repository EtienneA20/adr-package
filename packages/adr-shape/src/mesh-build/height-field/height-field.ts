import { numberAt } from "../../assert";
import type { IPart } from "../../document";
import { createDistanceField, treatmentPolylines } from "../../mesh-field";
import { EEdgeFace, type IExtrusionVolume } from "../../volume";
import { profileShape, type IProfileShape } from "../profile-shape";
import type { IResolvedMeshOptions } from "../resolved-options";

/**
 * Hauteurs des deux faces d'une extrusion en un point du contour.
 *
 * @internal
 */
export interface IHeightSample {
  /** Altitude de la face supérieure (mm). */
  readonly top: number;
  /** Altitude de la face inférieure (mm). */
  readonly bottom: number;
  /** Profondeur retirée sur la face supérieure (mm). */
  readonly topDepth: number;
  /** Profondeur retirée sur la face inférieure (mm). */
  readonly bottomDepth: number;
  /**
   * Marge avant le plus proche profil (mm) : distance au bord moins portée, minimum sur les
   * traitements (`Infinity` loin de tout bord traité). Un segment dont les deux extrémités ont
   * une marge supérieure à sa demi-longueur ne touche aucun profil.
   */
  readonly clearance: number;
  /** Traitement qui creuse la face supérieure en ce point, s'il y en a un. */
  readonly topTreatment: string | undefined;
  /** Traitement qui creuse la face inférieure en ce point, s'il y en a un. */
  readonly bottomTreatment: string | undefined;
}

/**
 * Ligne de rupture de pente : ligne de niveau `level` du champ `field`.
 *
 * @internal
 */
export interface ICreaseLine {
  /** Distance au bord du traitement (mm). */
  readonly field: (x: number, y: number) => number;
  /** Distance de la rupture (mm). */
  readonly level: number;
}

/**
 * Champ de hauteurs d'une extrusion : les faces en un point et les ruptures de pente à garder.
 *
 * @internal
 */
export interface IHeightField {
  /** Hauteurs en un point (mm). */
  readonly sample: (x: number, y: number) => IHeightSample;
  /** Lignes à garder dans le maillage : ruptures de pente et limite de chaque profil. */
  readonly creases: readonly ICreaseLine[];
  /** Traitements, dans l'ordre du volume. */
  readonly treatments: readonly ITreatmentField[];
}

/**
 * Traitement prêt à évaluer.
 *
 * @internal
 */
export interface ITreatmentField {
  /** Identifiant du traitement. */
  readonly id: string;
  /** Faces touchées. */
  readonly faces: EEdgeFace;
  /** Profil évalué. */
  readonly shape: IProfileShape;
  /** Distance aux bords du traitement (`Infinity` au-delà de la portée du profil). */
  readonly distance: (x: number, y: number) => number;
}

/** Profondeur retirée sur une face et le traitement qui la retire. */
interface IFaceDepth {
  /** Profondeur (mm). */
  readonly depth: number;
  /** Traitement, ou `undefined` si la face est intacte. */
  readonly treatment: string | undefined;
}

/**
 * Profondeur retirée sur une face : la plus forte des traitements qui la touchent (deux profils
 * qui se recouvrent, à un coin, se coupent comme deux passes d'outil).
 *
 * @param fields - Traitements.
 * @param face - Face (`TOP` ou `BOTTOM`).
 * @param distances - Distance du point aux bords de chaque traitement.
 * @returns La profondeur et son traitement.
 */
function faceDepth(
  fields: readonly ITreatmentField[],
  face: EEdgeFace,
  distances: readonly number[],
): IFaceDepth {
  let best: IFaceDepth = { depth: 0, treatment: undefined };
  fields.forEach((field, index) => {
    if (field.faces !== face && field.faces !== EEdgeFace.BOTH) return;
    const depth = field.shape.depth(numberAt(distances, index));
    if (depth > best.depth) best = { depth, treatment: field.id };
  });
  return best;
}

/**
 * Champ de hauteurs d'une extrusion. L'épaisseur est symétrique autour de `offset` ; chaque
 * face descend de la profondeur de ses profils de bord. Si les deux faces retirent plus que
 * l'épaisseur moins `minThickness`, leurs profondeurs sont réduites dans la même proportion :
 * la pièce garde l'épaisseur plancher (un fil de lame, un bord arrondi des deux côtés) au lieu
 * de se croiser.
 *
 * @param part - Pièce (contour et plages de bord).
 * @param volume - Extrusion.
 * @param options - Réglages du maillage.
 * @returns Le champ de hauteurs.
 * @internal
 */
export function createHeightField(
  part: Pick<IPart, "contour" | "edgeRanges">,
  volume: IExtrusionVolume,
  options: IResolvedMeshOptions,
): IHeightField {
  const { thickness } = volume;
  const middle = volume.offset ?? 0;
  const fields: ITreatmentField[] = volume.edges.map((treatment) => {
    const shape = profileShape(treatment.profile, thickness, treatment.faces);
    // Un peu au-delà de la portée : le champ reste continu autour de la dernière rupture.
    const cutoff = shape.reach + 2 * options.tolerance;
    const polylines = treatmentPolylines(part, treatment, options.tolerance);
    return {
      id: treatment.id,
      faces: treatment.faces,
      shape,
      distance: createDistanceField(polylines, cutoff),
    };
  });
  const allowed = Math.max(0, thickness - options.minThickness);
  return {
    sample: (x, y) => {
      const distances = fields.map((field) => field.distance(x, y));
      const clearance = Math.min(
        Infinity,
        ...fields.map((field, index) => numberAt(distances, index) - field.shape.reach),
      );
      const top = faceDepth(fields, EEdgeFace.TOP, distances);
      const bottom = faceDepth(fields, EEdgeFace.BOTTOM, distances);
      const removed = top.depth + bottom.depth;
      const scale = removed > allowed ? allowed / removed : 1;
      return {
        top: middle + thickness / 2 - top.depth * scale,
        bottom: middle - thickness / 2 + bottom.depth * scale,
        clearance,
        topDepth: top.depth * scale,
        bottomDepth: bottom.depth * scale,
        topTreatment: top.treatment,
        bottomTreatment: bottom.treatment,
      };
    },
    treatments: fields,
    // La portée est toujours une ligne du maillage, même sans rupture de pente (arrondi tangent
    // à la face) : c'est la limite de la zone du profil, qui serait sinon en dents de scie.
    creases: fields.flatMap((field) =>
      [...new Set([...field.shape.creases, field.shape.reach])].map((level) => ({
        field: field.distance,
        level,
      })),
    ),
  };
}
