import { isWithin } from "../../io-shared";
import type { SvgPathSegment } from "../../svg-path-data";
import type { IMatrix2D } from "../../transform";

/**
 * Plus grande valeur acceptée avant conversion (unités de l'élément), et inverse de la plus
 * petite : leurs puissances quatrièmes, dans les calculs d'arc, restent loin des limites de la
 * double précision (1e308).
 */
const MAX_RAW = 1e12;

/**
 * Indique si un segment a des valeurs exploitables par les calculs d'arc et de courbe.
 *
 * @param segment - Segment.
 * @returns `true` s'il est exploitable.
 */
function isUsable(segment: SvgPathSegment): boolean {
  if (segment.kind === "close") return true;
  if (!isWithin(segment.to, MAX_RAW)) return false;
  if (segment.kind === "cubic")
    return isWithin(segment.c1, MAX_RAW) && isWithin(segment.c2, MAX_RAW);
  if (segment.kind !== "arc") return true;
  const { rx, ry } = segment;
  return isWithin({ x: rx, y: ry }, MAX_RAW) && Math.min(rx, ry) >= 1 / MAX_RAW;
}

/**
 * Indique si les segments d'une forme et sa matrice sont exploitables : ni infini, ni valeur si
 * grande ou si petite que les calculs déborderaient (échelle de 1e200, rayon de 1e-200). La
 * position finale, en millimètres, est vérifiée ensuite.
 *
 * @param segments - Segments de la forme.
 * @param matrix - Unités de l'élément → millimètres.
 * @returns `true` si tout est exploitable.
 * @internal
 */
export function areSegmentsUsable(segments: readonly SvgPathSegment[], matrix: IMatrix2D): boolean {
  const { a, b, c, d, e, f } = matrix;
  return (
    isWithin({ x: a, y: b }, MAX_RAW) &&
    isWithin({ x: c, y: d }, MAX_RAW) &&
    isWithin({ x: e, y: f }, MAX_RAW) &&
    segments.every(isUsable)
  );
}
