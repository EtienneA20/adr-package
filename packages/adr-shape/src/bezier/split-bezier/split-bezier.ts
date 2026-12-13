import { assertParameter } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { vec2Lerp } from "../../vector";
import type { ICubicBezier } from "../cubic-bezier";

/**
 * Coupe un segment en deux au paramètre `t`, sans changer sa forme.
 *
 * Algorithme de de Casteljau : interpolations successives entre points de contrôle,
 * numériquement stable (seulement des combinaisons convexes pour t dans [0, 1]).
 *
 * @param curve - Segment à couper.
 * @param t - Paramètre de coupe dans [0, 1].
 * @returns Les deux segments `[avant, après]`, qui se rejoignent en B(t).
 * @throws {@link ShapeError} `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].
 * @example
 * ```ts
 * const [before, after] = splitBezier(curve, 0.25);
 * before.p3; // = after.p0 = bezierPoint(curve, 0.25)
 * ```
 * @since 0.1.0
 */
export function splitBezier(curve: ICubicBezier, t: number): readonly [ICubicBezier, ICubicBezier] {
  assertParameter(t);
  const { p0, p1, p2, p3 } = curve;
  const a = vec2Lerp(p0, p1, t);
  const b = vec2Lerp(p1, p2, t);
  const c = vec2Lerp(p2, p3, t);
  const d = vec2Lerp(a, b, t);
  const e = vec2Lerp(b, c, t);
  const split = vec2Lerp(d, e, t);
  return [
    { p0, p1: a, p2: d, p3: split },
    { p0: split, p1: e, p2: c, p3 },
  ];
}

/**
 * Portion d'un segment entre deux paramètres.
 *
 * @param curve - Segment.
 * @param t0 - Paramètre de début dans [0, 1].
 * @param t1 - Paramètre de fin dans [t0, 1].
 * @returns Le segment qui parcourt la même courbe de B(t0) à B(t1).
 * @throws {@link ShapeError} `INVALID_PARAMETER` si un paramètre n'est pas dans [0, 1] ou si
 * `t0` est supérieur à `t1`.
 * @example
 * ```ts
 * const middle = bezierSlice(curve, 0.25, 0.75);
 * ```
 * @since 0.1.0
 */
export function bezierSlice(curve: ICubicBezier, t0: number, t1: number): ICubicBezier {
  assertParameter(t0);
  assertParameter(t1);
  if (t0 > t1) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PARAMETER,
      `Le début de la portion (${String(t0)}) dépasse sa fin (${String(t1)}).`,
      { t0, t1 },
    );
  }
  if (t1 === 0) return { p0: curve.p0, p1: curve.p0, p2: curve.p0, p3: curve.p0 };
  const [head] = splitBezier(curve, t1);
  return splitBezier(head, t0 / t1)[1];
}
