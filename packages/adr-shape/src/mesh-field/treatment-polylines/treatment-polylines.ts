import { itemAt } from "../../assert";
import {
  anchorIndex,
  findPathOfAnchor,
  flattenPath,
  samplePath,
  type IEdgeRange,
  type IPath,
  type IPathLocation,
} from "../../path";
import type { IVec2 } from "../../vector";
import type { IEdgeTreatment } from "../../volume";
import type { IPolyline } from "../distance-field";

/** Pièce réduite à ce qu'il faut pour trouver les bords d'un traitement. */
interface IEdgeSource {
  /** Contour. */
  readonly contour: { readonly outer: IPath; readonly holes: readonly IPath[] };
  /** Plages de bord nommées. */
  readonly edgeRanges: readonly IEdgeRange[];
}

/**
 * Position le long d'un tracé, en nombre de segments depuis la première ancre.
 *
 * @param path - Tracé.
 * @param location - Position.
 * @returns L'index du segment plus le paramètre.
 */
function parameterOf(path: IPath, location: IPathLocation): number {
  return anchorIndex(path, location.anchorId) + location.t;
}

/**
 * Polyligne d'une plage de bord : point de départ exact, points d'aplatissement compris entre
 * les deux positions (en passant par la fermeture si la fin précède le début), point d'arrivée
 * exact.
 *
 * @param path - Tracé fermé qui porte la plage.
 * @param range - Plage.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @returns La polyligne ouverte.
 */
function rangePolyline(path: IPath, range: IEdgeRange, tolerance: number): IPolyline {
  const count = path.anchors.length;
  const start = parameterOf(path, range.start);
  let end = parameterOf(path, range.end);
  if (end <= start) end += count;
  const { points, locations } = flattenPath(path, { tolerance });
  const inside: { parameter: number; point: IVec2 }[] = [];
  locations.forEach((location, index) => {
    const parameter = parameterOf(path, location);
    for (const unwrapped of [parameter, parameter + count]) {
      if (unwrapped > start && unwrapped < end)
        inside.push({ parameter: unwrapped, point: itemAt(points, index) });
    }
  });
  inside.sort((a, b) => a.parameter - b.parameter);
  return {
    points: [
      samplePath(path, range.start).point,
      ...inside.map(({ point }) => point),
      samplePath(path, range.end).point,
    ],
    closed: false,
  };
}

/**
 * Bords visés par un traitement de bord ou un motif de surface : les polylignes de ses plages
 * nommées, ou tout le pourtour (extérieur et trous) s'il n'en nomme aucune. Une plage absente
 * de la pièce est ignorée (`validatePartVolume` et `validateDocument` la signalent).
 *
 * @param part - Pièce.
 * @param treatment - Traitement ou motif : ses plages nommées.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @returns Les polylignes.
 * @internal
 */
export function treatmentPolylines(
  part: IEdgeSource,
  treatment: Pick<IEdgeTreatment, "edgeRanges">,
  tolerance: number,
): IPolyline[] {
  if (treatment.edgeRanges === undefined) {
    return [part.contour.outer, ...part.contour.holes].map((path) => ({
      points: flattenPath(path, { tolerance }).points,
      closed: true,
    }));
  }
  const names = new Set(treatment.edgeRanges);
  return part.edgeRanges.flatMap((range) => {
    const path = names.has(range.name)
      ? findPathOfAnchor(part.contour, range.start.anchorId)
      : undefined;
    return path ? [rangePolyline(path, range, tolerance)] : [];
  });
}
