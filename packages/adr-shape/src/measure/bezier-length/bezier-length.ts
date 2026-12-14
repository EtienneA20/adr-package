import { assertPositive } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import { DEFAULT_PRECISION } from "../../units";
import { vec2Distance, type IVec2 } from "../../vector";
import { gaussLegendre } from "../gauss-legendre";
import type { IPrecisionOptions } from "../precision-options";

/** Profondeur maximale de la subdivision adaptative (au plus 4 096 sous-intervalles). */
const MAX_DEPTH = 12;

/**
 * Vitesse `|B'(t)|` d'une cubique, à partir de son hodographe (quadratique de points
 * `3(p1 - p0)`, `3(p2 - p1)`, `3(p3 - p2)`), sans contrôle du paramètre.
 *
 * @param curve - Segment.
 * @returns La fonction vitesse.
 */
function speedOf(curve: ICubicBezier): (t: number) => number {
  const difference = (a: IVec2, b: IVec2): IVec2 => ({ x: 3 * (b.x - a.x), y: 3 * (b.y - a.y) });
  const d0 = difference(curve.p0, curve.p1);
  const d1 = difference(curve.p1, curve.p2);
  const d2 = difference(curve.p2, curve.p3);
  return (t) => {
    const s = 1 - t;
    const w0 = s * s;
    const w1 = 2 * s * t;
    const w2 = t * t;
    return Math.hypot(w0 * d0.x + w1 * d1.x + w2 * d2.x, w0 * d0.y + w1 * d1.y + w2 * d2.y);
  };
}

/**
 * Intégrale adaptative de la vitesse sur [a, b] : on compare l'estimation de l'intervalle à
 * la somme de ses deux moitiés, et on subdivise tant qu'elles diffèrent de plus de la
 * tolérance (partagée entre les moitiés).
 *
 * @param speed - Fonction vitesse.
 * @param interval - Bornes `[a, b]` et estimation déjà calculée sur cet intervalle.
 * @param tolerance - Erreur admise sur cet intervalle.
 * @param depth - Profondeur courante.
 * @returns La longueur de l'intervalle.
 */
function adaptiveLength(
  speed: (t: number) => number,
  interval: readonly [number, number, number],
  tolerance: number,
  depth: number,
): number {
  const [a, b, whole] = interval;
  const middle = (a + b) / 2;
  const left = gaussLegendre(speed, a, middle);
  const right = gaussLegendre(speed, middle, b);
  if (depth >= MAX_DEPTH || Math.abs(left + right - whole) <= tolerance) return left + right;
  return (
    adaptiveLength(speed, [a, middle, left], tolerance / 2, depth + 1) +
    adaptiveLength(speed, [middle, b, right], tolerance / 2, depth + 1)
  );
}

/**
 * Longueur d'arc d'un segment de Bézier cubique, à `precision` près.
 *
 * Méthode : la longueur est encadrée par la corde et la longueur du polygone de contrôle
 * (Gravesen, « Adaptive subdivision and the length and energy of Bézier curves », 1997).
 * Quand l'encadrement est plus étroit que deux fois la précision (segment presque droit), son
 * milieu suffit ; sinon, la vitesse est intégrée par Gauss-Legendre à 8 points avec
 * subdivision adaptative, qui converge aussi près des rebroussements (vitesse nulle).
 *
 * @param curve - Segment.
 * @param options - Précision visée.
 * @returns La longueur (mm).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la précision n'est pas strictement positive.
 * @example
 * ```ts
 * bezierLength({ p0: vec2(0, 0), p1: vec2(1, 0), p2: vec2(2, 0), p3: vec2(3, 0) }); // 3
 * ```
 * @since 0.1.0
 */
export function bezierLength(curve: ICubicBezier, options: IPrecisionOptions = {}): number {
  const precision = options.precision ?? DEFAULT_PRECISION;
  assertPositive(precision, "precision");
  const chord = vec2Distance(curve.p0, curve.p3);
  const polygon =
    vec2Distance(curve.p0, curve.p1) +
    vec2Distance(curve.p1, curve.p2) +
    vec2Distance(curve.p2, curve.p3);
  if (polygon - chord <= 2 * precision) return (chord + polygon) / 2;
  const speed = speedOf(curve);
  const length = adaptiveLength(speed, [0, 1, gaussLegendre(speed, 0, 1)], precision, 0);
  return Math.min(polygon, Math.max(chord, length));
}
