import { assertFinite, assertPositive, itemAt } from "../../assert";
import { isBezierLinear, type ICubicBezier } from "../../bezier";
import { createAnchor, createPath } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { fitCubic, fitError } from "../../least-squares";
import { EAnchorKind, type IAnchor, type IPath } from "../../path";
import { DEFAULT_FIT_TOLERANCE, EPSILON } from "../../units";
import {
  vec2Add,
  vec2Cross,
  vec2Length,
  vec2Distance,
  vec2Dot,
  vec2Normalize,
  vec2Scale,
  vec2Sub,
  type IVec2,
} from "../../vector";
import type { IFitOptions } from "../fit-options";

/** Déviation par défaut au-delà de laquelle un point devient un coin (radians). */
const DEFAULT_CORNER_ANGLE = Math.PI / 4;

/** Vecteur nul. */
const ZERO: IVec2 = { x: 0, y: 0 };

/** Cubique ajustée et nature de son point de départ. */
interface IFittedCurve {
  readonly curve: ICubicBezier;
  /** Le point de départ est un coin (sinon la tangente y est continue). */
  readonly corner: boolean;
}

/**
 * Points sans doublons consécutifs (ni, pour une polyligne fermée, de dernier point égal au
 * premier).
 *
 * @param points - Polyligne.
 * @param closed - Polyligne fermée.
 * @returns Les points distincts.
 */
function distinctPoints(points: readonly IVec2[], closed: boolean): IVec2[] {
  const distinct = points.filter(
    (point, index) => index === 0 || vec2Distance(point, itemAt(points, index - 1)) >= EPSILON,
  );
  const last = distinct.at(-1);
  if (closed && distinct.length > 1 && last && vec2Distance(last, itemAt(distinct, 0)) < EPSILON)
    distinct.pop();
  return distinct;
}

/**
 * Index des coins : points où la direction tourne de plus de `cornerAngle`. Les extrémités
 * d'une polyligne ouverte sont toujours des coins.
 *
 * @param points - Points distincts.
 * @param closed - Polyligne fermée.
 * @param cornerAngle - Déviation limite (radians).
 * @returns Les index des coins, croissants.
 */
function cornerIndices(points: readonly IVec2[], closed: boolean, cornerAngle: number): number[] {
  const count = points.length;
  return points.flatMap((point, index) => {
    if (!closed && (index === 0 || index === count - 1)) return [index];
    const incoming = vec2Sub(point, itemAt(points, (index - 1 + count) % count));
    const outgoing = vec2Sub(itemAt(points, (index + 1) % count), point);
    const deviation = Math.abs(
      Math.atan2(vec2Cross(incoming, outgoing), vec2Dot(incoming, outgoing)),
    );
    return deviation > cornerAngle ? [index] : [];
  });
}

/**
 * Tangente unitaire en un point, de son prédécesseur vers son successeur, par la méthode de
 * Bessel : dérivée de la parabole qui passe par les trois points, paramétrée par la longueur de
 * corde. Contrairement à la différence centrale `next − previous`, elle reste exacte au second
 * ordre quand les points sont inégalement espacés (une polyligne issue d'un décalage alterne
 * segments longs et arcs de raccord courts) ; une tangente fausse aux points de découpe
 * imposerait des cubiques très courtes pour rester sous la tolérance.
 *
 * @param previous - Point précédent.
 * @param point - Point.
 * @param next - Point suivant.
 * @returns La direction unitaire ; pour un demi-tour exact (tangente nulle), la direction
 * d'arrivée.
 */
function besselTangent(previous: IVec2, point: IVec2, next: IVec2): IVec2 {
  const before = vec2Distance(previous, point);
  const after = vec2Distance(point, next);
  const total = before + after;
  const incoming = vec2Scale(vec2Sub(point, previous), after / (before * total));
  const outgoing = vec2Scale(vec2Sub(next, point), before / (after * total));
  const tangent = vec2Normalize(vec2Add(incoming, outgoing));
  return vec2Length(tangent) === 0 ? vec2Normalize(vec2Sub(point, previous)) : tangent;
}

/**
 * Ajuste récursivement une suite de points (Schneider) : une cubique si l'écart reste sous la
 * tolérance, sinon découpe au point le plus éloigné, où la tangente commune est la direction
 * centrale (continuité de tangente entre les deux moitiés).
 *
 * @param run - Points de la suite (au moins 2).
 * @param tangents - Directions unitaires des poignées de départ et d'arrivée.
 * @param tolerance - Écart maximal (mm).
 * @returns Les cubiques, dans l'ordre.
 */
function fitRun(
  run: readonly IVec2[],
  tangents: readonly [IVec2, IVec2],
  tolerance: number,
): ICubicBezier[] {
  const { curve, params } = fitCubic(run, tangents[0], tangents[1]);
  const { distance, index } = fitError(curve, run, params);
  if (run.length <= 2 || distance <= tolerance) return [curve];
  const split = Math.min(run.length - 2, Math.max(1, index));
  const center = vec2Scale(
    besselTangent(itemAt(run, split - 1), itemAt(run, split), itemAt(run, split + 1)),
    -1,
  );
  return [
    ...fitRun(run.slice(0, split + 1), [tangents[0], center], tolerance),
    ...fitRun(run.slice(split), [vec2Scale(center, -1), tangents[1]], tolerance),
  ];
}

/**
 * Découpe la polyligne en suites entre coins et ajuste chacune ; une polyligne fermée sans
 * coin forme une seule suite, raccordée en tangence au premier point.
 *
 * @param points - Points distincts.
 * @param corners - Index des coins.
 * @param closed - Polyligne fermée.
 * @param tolerance - Écart maximal (mm).
 * @returns Les cubiques, avec la nature de leur point de départ.
 */
function fitRuns(
  points: readonly IVec2[],
  corners: readonly number[],
  closed: boolean,
  tolerance: number,
): IFittedCurve[] {
  const count = points.length;
  if (corners.length === 0) {
    const tangent = besselTangent(itemAt(points, -1), itemAt(points, 0), itemAt(points, 1));
    const run = [...points, itemAt(points, 0)];
    return fitRun(run, [tangent, vec2Scale(tangent, -1)], tolerance).map((curve) => ({
      curve,
      corner: false,
    }));
  }
  const breaks = closed ? [...corners, itemAt(corners, 0) + count] : corners;
  return breaks.slice(1).flatMap((end, rank) => {
    const start = itemAt(breaks, rank);
    const run = Array.from({ length: end - start + 1 }, (_, offset) =>
      itemAt(points, (start + offset) % count),
    );
    const tangents = [
      vec2Normalize(vec2Sub(itemAt(run, 1), itemAt(run, 0))),
      vec2Normalize(vec2Sub(itemAt(run, -2), itemAt(run, -1))),
    ] as const;
    return fitRun(run, tangents, tolerance).map((curve, index) => ({ curve, corner: index === 0 }));
  });
}

/**
 * Cubiques droites entre deux coins : elles recevront des poignées nulles.
 *
 * @param fitted - Cubiques ajustées.
 * @param closed - Tracé fermé.
 * @returns Un indicateur par cubique.
 */
function straightCurves(fitted: readonly IFittedCurve[], closed: boolean): boolean[] {
  const count = fitted.length;
  return fitted.map(({ curve, corner }, index) => {
    const endCorner =
      (index === count - 1 && !closed) || itemAt(fitted, (index + 1) % count).corner;
    return corner && endCorner && isBezierLinear(curve);
  });
}

/**
 * Type d'une ancre ajustée.
 *
 * @param handleIn - Poignée entrante.
 * @param handleOut - Poignée sortante.
 * @param corner - L'ancre est un coin.
 * @returns `SHARP` sans poignée, `CORNER` pour un coin, `SMOOTH` sinon.
 */
function fittedKind(handleIn: IVec2, handleOut: IVec2, corner: boolean): EAnchorKind {
  if (handleIn === ZERO && handleOut === ZERO) return EAnchorKind.SHARP;
  return corner ? EAnchorKind.CORNER : EAnchorKind.SMOOTH;
}

/**
 * Ancres d'un tracé à partir de ses cubiques. Une cubique droite entre deux coins reçoit des
 * poignées nulles.
 *
 * @param fitted - Cubiques ajustées.
 * @param closed - Tracé fermé.
 * @param createId - Générateur d'identifiants.
 * @returns Les ancres.
 */
function anchorsOf(
  fitted: readonly IFittedCurve[],
  closed: boolean,
  createId: (() => string) | undefined,
): IAnchor[] {
  const count = fitted.length;
  const straight = straightCurves(fitted, closed);
  const handleOf = (index: number, side: "in" | "out"): IVec2 => {
    const rank = side === "in" ? (index - 1 + count) % count : index;
    const exists = side === "in" ? index > 0 || closed : index < count;
    if (!exists || itemAt(straight, rank)) return ZERO;
    const { curve } = itemAt(fitted, rank);
    return side === "in" ? vec2Sub(curve.p2, curve.p3) : vec2Sub(curve.p1, curve.p0);
  };
  return Array.from({ length: closed ? count : count + 1 }, (_, index) => {
    const after = fitted[index];
    const handleIn = handleOf(index, "in");
    const handleOut = handleOf(index, "out");
    const position = after ? after.curve.p0 : itemAt(fitted, -1).curve.p3;
    const kind = fittedKind(handleIn, handleOut, after?.corner ?? true);
    return createAnchor(position, { createId, handleIn, handleOut, kind });
  });
}

/**
 * Ajuste une polyligne (tracé à main levée, import de points) en tracé de cubiques
 * (P. J. Schneider, « An Algorithm for Automatically Fitting Digitized Curves », Graphics
 * Gems, 1990) : la polyligne est coupée aux coins (déviation supérieure à `cornerAngle`), puis
 * chaque portion est approchée par des cubiques raccordées en tangence, découpées tant que
 * l'écart dépasse `tolerance`. Chaque point d'entrée est à moins de `tolerance` du résultat.
 *
 * @param points - Polyligne (les doublons consécutifs sont ignorés).
 * @param options - Tolérance, angle de coin, fermeture et générateur d'identifiants.
 * @returns Le tracé ajusté.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la polyligne a moins de deux points
 * distincts (trois si elle est fermée), si la tolérance n'est pas strictement positive ou si
 * l'angle de coin n'est pas fini.
 * @example
 * ```ts
 * const path = fitPolyline(pointerSamples, { tolerance: 0.2 });
 * ```
 * @since 0.1.0
 */
export function fitPolyline(points: readonly IVec2[], options: IFitOptions = {}): IPath {
  const tolerance = options.tolerance ?? DEFAULT_FIT_TOLERANCE;
  const cornerAngle = options.cornerAngle ?? DEFAULT_CORNER_ANGLE;
  const closed = options.closed ?? false;
  assertPositive(tolerance, "tolerance");
  assertFinite(cornerAngle, "cornerAngle");
  const distinct = distinctPoints(points, closed);
  if (distinct.length < (closed ? 3 : 2)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `La polyligne doit avoir au moins ${closed ? "trois" : "deux"} points distincts.`,
      { count: distinct.length },
    );
  }
  const corners = cornerIndices(distinct, closed, cornerAngle);
  const fitted = fitRuns(distinct, corners, closed, tolerance);
  return createPath(anchorsOf(fitted, closed, options.createId), closed);
}
