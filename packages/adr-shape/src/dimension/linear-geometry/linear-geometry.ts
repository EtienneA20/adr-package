import { EAxis } from "../../edit";
import { applyToPoint, applyToVector, type IMatrix2D } from "../../transform";
import { EPSILON } from "../../units";
import {
  type IVec2,
  vec2,
  vec2Add,
  vec2Angle,
  vec2Distance,
  vec2Dot,
  vec2Lerp,
  vec2Normalize,
  vec2Perp,
  vec2Scale,
  vec2Sub,
} from "../../vector";
import type { IDimensionGeometry } from "../dimension-geometry-model";

/**
 * Ramène un angle de texte dans ]-π/2, π/2] : un texte orienté vers la gauche serait lu à
 * l'envers.
 *
 * @param angle - Angle dans ]-π, π].
 * @returns L'angle lisible.
 * @internal
 */
export function readableAngle(angle: number): number {
  if (angle > Math.PI / 2) return angle - Math.PI;
  if (angle <= -Math.PI / 2) return angle + Math.PI;
  return angle;
}

/**
 * Direction de mesure : l'axe demandé (orienté de `from` vers `to`) ou la direction
 * `from` → `to` (axe X si les points sont confondus).
 *
 * @param from - Premier point.
 * @param to - Second point.
 * @param axis - Axe de projection, s'il y en a un.
 * @returns La direction unitaire.
 * @internal
 */
export function measureDirection(from: IVec2, to: IVec2, axis?: EAxis): IVec2 {
  if (axis === EAxis.X) return vec2(to.x < from.x ? -1 : 1, 0);
  if (axis === EAxis.Y) return vec2(0, to.y < from.y ? -1 : 1);
  return vec2Distance(from, to) < EPSILON ? vec2(1, 0) : vec2Normalize(vec2Sub(to, from));
}

/**
 * Géométrie d'une cote linéaire (sans sa valeur) : la ligne de cote est parallèle à la
 * direction de mesure, décalée de `offset` à gauche de celle-ci au-delà du point le plus
 * éloigné de ce côté, pour ne jamais couper les lignes d'attache.
 *
 * @param from - Premier point mesuré.
 * @param to - Second point mesuré.
 * @param offset - Décalage (mm, signe = côté).
 * @param axis - Axe de projection, s'il y en a un.
 * @returns La géométrie, sans valeur.
 * @internal
 */
export function linearGeometry(
  from: IVec2,
  to: IVec2,
  offset: number,
  axis?: EAxis,
): Omit<IDimensionGeometry, "value"> {
  const direction = measureDirection(from, to, axis);
  const normal = vec2Perp(direction);
  const heights = [vec2Dot(from, normal), vec2Dot(to, normal)];
  const level = offset >= 0 ? Math.max(...heights) + offset : Math.min(...heights) + offset;
  const a = vec2Add(from, vec2Scale(normal, level - vec2Dot(from, normal)));
  const b = vec2Add(to, vec2Scale(normal, level - vec2Dot(to, normal)));
  return {
    extensionLines: [
      [from, a],
      [to, b],
    ],
    line: [a, b],
    arrows: [
      { tip: a, direction: vec2Scale(direction, -1) },
      { tip: b, direction },
    ],
    textPosition: vec2Lerp(a, b, 0.5),
    textAngle: readableAngle(vec2Angle(direction)),
  };
}

/**
 * Passe une géométrie du repère d'une pièce à celui du document (isométrie).
 *
 * @param geometry - Géométrie dans le repère de la pièce.
 * @param matrix - Matrice pièce → document.
 * @returns La géométrie dans le document.
 * @internal
 */
export function transformGeometry(
  geometry: Omit<IDimensionGeometry, "value">,
  matrix: IMatrix2D,
): Omit<IDimensionGeometry, "value"> {
  const point = (p: IVec2): IVec2 => applyToPoint(matrix, p);
  const [a, b] = geometry.line;
  const angle = geometry.textAngle;
  const direction = applyToVector(matrix, vec2(Math.cos(angle), Math.sin(angle)));
  return {
    extensionLines: geometry.extensionLines.map(([p, q]) => [point(p), point(q)] as const),
    line: [point(a), point(b)],
    arrows: geometry.arrows.map((arrow) => ({
      tip: point(arrow.tip),
      direction: applyToVector(matrix, arrow.direction),
    })),
    textPosition: point(geometry.textPosition),
    textAngle: readableAngle(vec2Angle(direction)),
  };
}
