import { itemAt } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import { vec2Lerp, type IVec2 } from "../../vector";

/**
 * B-spline non rationnelle : degré, vecteur de nœuds et points de contrôle.
 *
 * @internal
 */
export interface IBSpline {
  readonly degree: number;
  readonly knots: readonly number[];
  readonly controls: readonly IVec2[];
}

/**
 * Forme polaire (blossom) d'une B-spline sur l'intervalle de nœuds [u_i, u_i+1[ : algorithme
 * de de Boor où chaque étape r prend son propre argument t_r (Ramshaw, « Blossoms are polar
 * forms », 1989). Avec p arguments égaux à t, c'est le point de la courbe en t ; avec k
 * arguments u_i+1 et p − k arguments u_i, c'est le k-ième point de contrôle de Bézier de
 * l'intervalle. Les dénominateurs ne s'annulent pas : chacun couvre l'intervalle non vide.
 *
 * @param spline - B-spline.
 * @param span - Indice i de l'intervalle, du degré au nombre de points de contrôle moins un.
 * @param args - Les p arguments de la forme polaire.
 * @returns Le point.
 */
function blossom(spline: IBSpline, span: number, args: readonly number[]): IVec2 {
  const { degree, knots, controls } = spline;
  const points = controls.slice(span - degree, span + 1);
  for (let r = 1; r <= degree; r++) {
    const t = itemAt(args, r - 1);
    for (let j = degree; j >= r; j--) {
      const knot = span - degree + j;
      const low = itemAt(knots, knot);
      const alpha = (t - low) / (itemAt(knots, knot + degree + 1 - r) - low);
      points[j] = vec2Lerp(itemAt(points, j - 1), itemAt(points, j), alpha);
    }
  }
  return itemAt(points, degree);
}

/**
 * Segment de Bézier de degré 1 à 3 élevé au degré 3 (Farin, « Curves and Surfaces for CAGD »,
 * élévation de degré) : la forme est inchangée. Un segment de degré 1 devient un segment droit
 * à poignées nulles, convention de la bibliothèque (même forme, paramétrage différent).
 *
 * @param points - Points de contrôle de Bézier (2 à 4).
 * @returns Le segment cubique.
 */
function toCubic(points: readonly IVec2[]): ICubicBezier {
  const p0 = itemAt(points, 0);
  const p3 = itemAt(points, points.length - 1);
  if (points.length === 2) return { p0, p1: p0, p2: p3, p3 };
  if (points.length === 3) {
    const middle = itemAt(points, 1);
    return { p0, p1: vec2Lerp(p0, middle, 2 / 3), p2: vec2Lerp(p3, middle, 2 / 3), p3 };
  }
  return { p0, p1: itemAt(points, 1), p2: itemAt(points, 2), p3 };
}

/**
 * Décompose une B-spline non rationnelle de degré 1 à 3 en segments de Bézier cubiques, un
 * par intervalle de nœuds non vide du domaine [u_p, u_n+1] : la décomposition est exacte
 * (équivalente à l'insertion de nœuds de Böhm jusqu'à la multiplicité p).
 *
 * @param spline - B-spline valide (nœuds croissants, au moins degré + 1 points de contrôle,
 * nombre de nœuds = points + degré + 1).
 * @returns Les segments, dans l'ordre.
 * @internal
 */
export function splineBeziers(spline: IBSpline): ICubicBezier[] {
  const { degree, knots, controls } = spline;
  const segments: ICubicBezier[] = [];
  for (let span = degree; span < controls.length; span++) {
    const low = itemAt(knots, span);
    const high = itemAt(knots, span + 1);
    if (high <= low) continue;
    const points = Array.from({ length: degree + 1 }, (_, k) =>
      blossom(spline, span, [
        ...Array.from({ length: degree - k }, () => low),
        ...Array.from({ length: k }, () => high),
      ]),
    );
    segments.push(toCubic(points));
  }
  return segments;
}

/**
 * Point d'une B-spline, éventuellement rationnelle, au paramètre t (de Boor en coordonnées
 * homogènes) : sert à échantillonner les splines qu'on ne convertit pas exactement.
 *
 * @param spline - B-spline.
 * @param weights - Poids des points de contrôle (tous 1 : non rationnelle).
 * @param t - Paramètre, dans le domaine [u_p, u_n+1].
 * @returns Le point.
 * @internal
 */
export function splinePoint(spline: IBSpline, weights: readonly number[], t: number): IVec2 {
  const { degree, knots, controls } = spline;
  let span = degree;
  while (span < controls.length - 1 && itemAt(knots, span + 1) <= t) span++;
  const homogeneous = {
    degree,
    knots,
    controls: controls.map(({ x, y }, index) => {
      const w = itemAt(weights, index);
      return { x: x * w, y: y * w };
    }),
  };
  const weight = {
    degree,
    knots,
    controls: weights.map((w) => ({ x: w, y: 0 })),
  };
  const args = Array.from({ length: degree }, () => t);
  const point = blossom(homogeneous, span, args);
  const w = blossom(weight, span, args).x;
  return { x: point.x / w, y: point.y / w };
}
