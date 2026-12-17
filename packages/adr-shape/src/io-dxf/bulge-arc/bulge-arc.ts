import type { IArcOrigin } from "../../path";
import type { IVec2 } from "../../vector";

/**
 * Arc d'un segment de polyligne à renflement (bulge). Le renflement b vaut tan(θ/4), θ étant
 * l'angle balayé (positif : sens trigonométrique). La demi-corde c/2 et cot(θ/2) = (1 − b²)/(2b)
 * placent le centre sur la médiatrice de la corde, côté gauche pour un petit arc direct ;
 * le rayon vaut c (1 + b²) / (4 |b|).
 *
 * @param from - Départ du segment.
 * @param to - Arrivée du segment, distincte du départ.
 * @param bulge - Renflement, non nul.
 * @returns L'arc, du départ à l'arrivée.
 * @internal
 */
export function bulgeArc(from: IVec2, to: IVec2, bulge: number): IArcOrigin {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const chord = Math.hypot(dx, dy);
  const offset = (1 - bulge * bulge) / (4 * bulge);
  const center = { x: (from.x + to.x) / 2 - dy * offset, y: (from.y + to.y) / 2 + dx * offset };
  return {
    center,
    radius: (chord * (1 + bulge * bulge)) / (4 * Math.abs(bulge)),
    startAngle: Math.atan2(from.y - center.y, from.x - center.x),
    sweepAngle: 4 * Math.atan(bulge),
  };
}

/**
 * Renflement d'un arc de polyligne : tan(θ/4), inverse de {@link bulgeArc}.
 *
 * @param sweepAngle - Angle balayé (radians, signé).
 * @returns Le renflement.
 * @internal
 */
export function arcBulge(sweepAngle: number): number {
  return Math.tan(sweepAngle / 4);
}
