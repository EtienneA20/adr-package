import { itemAt } from "../../assert";
import { flattenBezier, type ICubicBezier } from "../../bezier";
import { vec2Distance, vec2Lerp, type IVec2 } from "../../vector";

/** Écart admis entre la polyligne et la courbe pour situer le milieu (mm). */
const MIDPOINT_TOLERANCE = 0.001;

/**
 * Milieu d'un segment à mi-longueur (et non au paramètre 0,5, qui s'en écarte sur une courbe
 * dont les poignées sont inégales).
 *
 * La longueur est prise sur l'aplatissement du segment au micromètre : l'écart au vrai milieu
 * est du même ordre, très en dessous de tout rayon d'aimantation, et le calcul reste assez
 * rapide pour indexer des centaines de segments au début de chaque geste.
 *
 * @param segment - Segment.
 * @returns Le point à mi-longueur.
 * @internal
 */
export function segmentMidpoint(segment: ICubicBezier): IVec2 {
  const { points } = flattenBezier(segment, { tolerance: MIDPOINT_TOLERANCE });
  const lengths = points.slice(1).map((point, index) => vec2Distance(itemAt(points, index), point));
  let remaining = lengths.reduce((sum, length) => sum + length, 0) / 2;
  for (const [index, length] of lengths.entries()) {
    if (remaining <= length && length > 0) {
      return vec2Lerp(itemAt(points, index), itemAt(points, index + 1), remaining / length);
    }
    remaining -= length;
  }
  return segment.p0;
}
