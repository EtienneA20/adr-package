import { EPSILON } from "../../units";
import { vec2Cross, vec2Dot, vec2Length, vec2Lerp, vec2Sub, type IVec2 } from "../../vector";

/**
 * Marge sur les paramètres (sans dimension) : un contact en extrémité reste détecté malgré
 * l'arrondi du calcul des paramètres.
 */
const PARAMETER_MARGIN = 1e-9;

/**
 * Vrai si un paramètre est dans [0, 1], à la marge près.
 *
 * @param t - Paramètre.
 * @returns `true` si le paramètre est sur le segment.
 */
function onSegment(t: number): boolean {
  return t >= -PARAMETER_MARGIN && t <= 1 + PARAMETER_MARGIN;
}

/**
 * Point commun de deux segments de droite non dégénérés, s'il existe.
 *
 * Formulation paramétrique par produits vectoriels (Goldman, « Intersection of two lines in
 * three-space », Graphics Gems, 1990). Les tests de parallélisme et de colinéarité sont
 * relatifs aux longueurs, pour rester valables à toute échelle ; deux segments colinéaires
 * qui se chevauchent renvoient le début du chevauchement.
 *
 * @param a0 - Début du premier segment.
 * @param a1 - Fin du premier segment.
 * @param b0 - Début du second segment.
 * @param b1 - Fin du second segment.
 * @returns Le point commun, ou `undefined` si les segments sont disjoints.
 * @internal
 */
export function segmentIntersection(a0: IVec2, a1: IVec2, b0: IVec2, b1: IVec2): IVec2 | undefined {
  const r = vec2Sub(a1, a0);
  const s = vec2Sub(b1, b0);
  const qp = vec2Sub(b0, a0);
  const denominator = vec2Cross(r, s);
  const rLength = vec2Length(r);
  if (Math.abs(denominator) <= EPSILON * rLength * vec2Length(s)) {
    if (Math.abs(vec2Cross(qp, r)) > EPSILON * rLength * vec2Length(qp)) return undefined;
    const squared = rLength * rLength;
    const t0 = vec2Dot(qp, r) / squared;
    const t1 = t0 + vec2Dot(s, r) / squared;
    const low = Math.max(0, Math.min(t0, t1));
    return low <= Math.min(1, Math.max(t0, t1)) + PARAMETER_MARGIN
      ? vec2Lerp(a0, a1, Math.min(1, low))
      : undefined;
  }
  const t = vec2Cross(qp, s) / denominator;
  const u = vec2Cross(qp, r) / denominator;
  return onSegment(t) && onSegment(u) ? vec2Lerp(a0, a1, Math.min(1, Math.max(0, t))) : undefined;
}
