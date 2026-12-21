import { assertPositive } from "../../assert";
import { bezierDerivative, bezierSample, type ICubicBezier } from "../../bezier";
import { createArcPath, type IIdOptions } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPath } from "../../path";
import { DEFAULT_PRECISION, EPSILON } from "../../units";
import {
  vec2Add,
  vec2Cross,
  vec2Distance,
  vec2Dot,
  vec2Scale,
  vec2Sub,
  type IVec2,
} from "../../vector";
import type { IEditResult } from "../edit-result";
import { cornerAt, parameterAtDistance, replaceCorner, type ICorner } from "../replace-corner";

/** Itérations de la méthode de Newton. */
const ITERATIONS = 40;

/**
 * Point d'une courbe décalée et sa dérivée.
 *
 * @param segment - Courbe.
 * @param t - Paramètre.
 * @param offset - Décalage vers la gauche (mm).
 * @returns Le point décalé et la dérivée par rapport à `t`.
 */
function offsetPoint(
  segment: ICubicBezier,
  t: number,
  offset: number,
): { readonly point: IVec2; readonly derivative: IVec2 } {
  const { point, normal, curvature } = bezierSample(segment, t);
  return {
    point: vec2Add(point, vec2Scale(normal, offset)),
    derivative: vec2Scale(bezierDerivative(segment, t), 1 - offset * curvature),
  };
}

/**
 * Ramène un paramètre dans [0, 1].
 *
 * @param t - Paramètre.
 * @returns Le paramètre borné.
 */
function clamp(t: number): number {
  return Math.min(1, Math.max(0, t));
}

/**
 * Points de contact et centre de l'arc tangent aux deux segments d'un coin : croisement de
 * leurs courbes décalées du rayon, côté intérieur du virage (méthode de Newton, exacte en
 * quelques pas pour deux droites).
 *
 * @param corner - Coin.
 * @param radius - Rayon (mm).
 * @returns Les paramètres de contact et le centre, ou `undefined` si l'arc ne tient pas.
 */
function tangentArc(
  corner: ICorner,
  radius: number,
): { readonly incoming: number; readonly outgoing: number; readonly center: IVec2 } | undefined {
  const { incoming, outgoing, turn } = corner;
  const offset = Math.sign(turn) * radius;
  const reach = radius * Math.tan(Math.abs(turn) / 2);
  const { p0, p1, p2, p3 } = incoming;
  let a = 1 - (parameterAtDistance({ p0: p3, p1: p2, p2: p1, p3: p0 }, reach) ?? 1);
  let b = parameterAtDistance(outgoing, reach) ?? 1;
  for (let iteration = 0; iteration < ITERATIONS; iteration++) {
    const onIn = offsetPoint(incoming, a, offset);
    const onOut = offsetPoint(outgoing, b, offset);
    const gap = vec2Sub(onOut.point, onIn.point);
    const determinant = vec2Cross(onIn.derivative, onOut.derivative);
    if (Math.abs(determinant) < EPSILON) break;
    a = clamp(a + vec2Cross(gap, onOut.derivative) / determinant);
    b = clamp(b + vec2Cross(gap, onIn.derivative) / determinant);
  }
  const { point: center } = offsetPoint(incoming, a, offset);
  const found = vec2Distance(center, offsetPoint(outgoing, b, offset).point) < DEFAULT_PRECISION;
  return found && a < 1 && b > 0 ? { incoming: a, outgoing: b, center } : undefined;
}

/**
 * Arrondit un coin par un arc de cercle tangent à ses deux côtés, droits ou courbes (congé).
 * L'arc garde son origine exacte : il s'exporte en vrai arc.
 *
 * @param path - Tracé.
 * @param anchorId - Ancre du coin.
 * @param radius - Rayon de l'arc (mm).
 * @param options - Générateur des identifiants des ancres créées.
 * @returns Le nouveau tracé et le report des positions (celles de la partie coupée vont au
 * point le plus proche de l'arc).
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_ARGUMENT` si
 * le rayon n'est pas strictement positif, s'il est trop grand pour les côtés du coin, ou si
 * l'ancre n'est pas un coin.
 * @example
 * ```ts
 * const { path: next } = filletCorner(path, cornerId, 3); // congé de 3 mm
 * ```
 * @since 0.2.0
 */
export function filletCorner(
  path: IPath,
  anchorId: string,
  radius: number,
  options: IIdOptions = {},
): IEditResult {
  assertPositive(radius, "radius");
  const corner = cornerAt(path, anchorId);
  const arc = tangentArc(corner, radius);
  if (!arc) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "Le rayon est trop grand pour ce coin : l'arc ne tient pas entre ses deux côtés.",
      { anchorId, radius },
    );
  }
  const start = vec2Sub(bezierSample(corner.incoming, arc.incoming).point, arc.center);
  const end = vec2Sub(bezierSample(corner.outgoing, arc.outgoing).point, arc.center);
  const bridge = createArcPath(
    {
      center: arc.center,
      radius,
      startAngle: Math.atan2(start.y, start.x),
      sweepAngle: Math.atan2(vec2Cross(start, end), vec2Dot(start, end)),
    },
    options,
  );
  return replaceCorner(path, anchorId, { ...arc, bridge }, options);
}
