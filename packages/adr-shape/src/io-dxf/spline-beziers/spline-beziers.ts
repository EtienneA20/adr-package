import { itemAt } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import { vec2Lerp, vec2Scale, vec2Sub, type IVec2 } from "../../vector";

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
 * @param spline - Degré et nœuds de la B-spline.
 * @param span - Indice i de l'intervalle, du degré au nombre de points de contrôle moins un.
 * @param local - Les p + 1 points de contrôle de l'intervalle (indices i − p à i).
 * @param args - Les p arguments de la forme polaire.
 * @returns Le point.
 */
function blossom(
  { degree, knots }: Pick<IBSpline, "degree" | "knots">,
  span: number,
  local: readonly IVec2[],
  args: readonly number[],
): IVec2 {
  const points = [...local];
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
 * Points de contrôle de Bézier d'un intervalle de nœuds (même degré que la spline).
 *
 * @param spline - Degré et nœuds de la B-spline.
 * @param span - Indice de l'intervalle, non vide.
 * @param local - Les p + 1 points de contrôle de l'intervalle.
 * @returns Les p + 1 points de contrôle de Bézier.
 */
function spanBezier(
  spline: Pick<IBSpline, "degree" | "knots">,
  span: number,
  local: readonly IVec2[],
): IVec2[] {
  const { degree, knots } = spline;
  const low = itemAt(knots, span);
  const high = itemAt(knots, span + 1);
  return Array.from({ length: degree + 1 }, (_, k) =>
    blossom(spline, span, local, [
      ...Array.from({ length: degree - k }, () => low),
      ...Array.from({ length: k }, () => high),
    ]),
  );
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
    if (itemAt(knots, span + 1) <= itemAt(knots, span)) continue;
    const points = spanBezier(spline, span, controls.slice(span - degree, span + 1));
    segments.push(toCubic(points));
  }
  return segments;
}

/**
 * Courbe de Bézier rationnelle en coordonnées homogènes (points multipliés par leur poids).
 *
 * @internal
 */
export interface IRationalBezier {
  /** Points de contrôle multipliés par leur poids. */
  readonly points: readonly IVec2[];
  /** Poids. */
  readonly weights: readonly number[];
}

/**
 * Point d'une courbe et sa dérivée, au même paramètre.
 *
 * @internal
 */
export interface ICurvePoint {
  /** Point de la courbe. */
  readonly point: IVec2;
  /** Dérivée par rapport au paramètre. */
  readonly derivative: IVec2;
}

/**
 * Courbe de Bézier rationnelle d'un intervalle de nœuds d'une B-spline rationnelle. Seuls les
 * points de contrôle de l'intervalle sont lus : le coût ne dépend pas de la longueur de la
 * spline.
 *
 * @param spline - B-spline.
 * @param weights - Poids des points de contrôle (tous 1 : non rationnelle).
 * @param span - Indice de l'intervalle de nœuds, non vide.
 * @returns La courbe, parcourue de 0 à 1 sur l'intervalle.
 * @internal
 */
export function rationalSpan(
  spline: IBSpline,
  weights: readonly number[],
  span: number,
): IRationalBezier {
  const from = span - spline.degree;
  const local = weights.slice(from, span + 1);
  const points = spline.controls
    .slice(from, span + 1)
    .map((point, index) => vec2Scale(point, itemAt(local, index)));
  return {
    points: spanBezier(spline, span, points),
    weights: spanBezier(
      spline,
      span,
      local.map((x) => ({ x, y: 0 })),
    ).map(({ x }) => x),
  };
}

/**
 * Point et dérivée d'une courbe de Bézier rationnelle (de Casteljau). La dérivée d'une courbe
 * de degré p est p fois la différence des deux derniers points de l'algorithme ; celle de la
 * courbe rationnelle C = A / w s'en déduit : C' = (A' − w' · C) / w.
 *
 * @param curve - Courbe de degré 1 au moins.
 * @param t - Paramètre, de 0 à 1.
 * @returns Le point et la dérivée.
 * @internal
 */
export function rationalPoint(curve: IRationalBezier, t: number): ICurvePoint {
  const points = [...curve.points];
  const weights = [...curve.weights];
  const degree = points.length - 1;
  for (let count = degree; count > 1; count--) {
    for (let i = 0; i < count; i++) {
      points[i] = vec2Lerp(itemAt(points, i), itemAt(points, i + 1), t);
      weights[i] = itemAt(weights, i) * (1 - t) + itemAt(weights, i + 1) * t;
    }
  }
  const [a, b] = [itemAt(points, 0), itemAt(points, 1)];
  const [wa, wb] = [itemAt(weights, 0), itemAt(weights, 1)];
  const weight = wa * (1 - t) + wb * t;
  const point = vec2Scale(vec2Lerp(a, b, t), 1 / weight);
  const slope = vec2Sub(vec2Sub(b, a), vec2Scale(point, wb - wa));
  return { point, derivative: vec2Scale(slope, degree / weight) };
}
