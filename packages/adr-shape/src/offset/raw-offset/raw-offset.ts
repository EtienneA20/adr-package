import { itemAt } from "../../assert";
import {
  vec2Add,
  vec2Cross,
  vec2Distance,
  vec2Dot,
  vec2Normalize,
  vec2Rotate,
  vec2Scale,
  vec2Sub,
  type IVec2,
} from "../../vector";
import { EOffsetJoin } from "../offset-join";

/** Angle sous lequel deux côtés consécutifs sont considérés alignés (radians). */
const STRAIGHT = 1e-9;

/** Paramètres du décalage brut. */
export interface IRawOffsetOptions {
  /** Distance signée (positive : à droite du sens de parcours). */
  readonly distance: number;
  /** Forme des coins saillants. */
  readonly join: EOffsetJoin;
  /** Longueur maximale d'un coin `MITER`, en multiples de `|distance|`. */
  readonly miterLimit: number;
  /** Écart maximal entre un arc de coin et ses cordes (mm). */
  readonly tolerance: number;
}

/**
 * Normale à droite d'une direction unitaire.
 *
 * @param direction - Direction.
 * @returns La normale (rotation de −90°).
 */
function rightNormal(direction: IVec2): IVec2 {
  return { x: direction.y, y: -direction.x };
}

/**
 * Points intérieurs d'un coin saillant, entre les extrémités décalées `p + n1·d` et
 * `p + n2·d` (exclues).
 *
 * @param p - Sommet.
 * @param normals - Normales à droite des côtés entrant et sortant.
 * @param sweep - Rotation de `n1` vers `n2` (radians, du signe de la distance).
 * @param options - Paramètres du décalage.
 * @returns Les points du coin.
 */
function joinPoints(
  p: IVec2,
  normals: readonly [IVec2, IVec2],
  sweep: number,
  options: IRawOffsetOptions,
): IVec2[] {
  const { distance, join, miterLimit, tolerance } = options;
  const [n1, n2] = normals;
  if (join === EOffsetJoin.ROUND) {
    const radius = Math.abs(distance);
    const step = tolerance >= radius ? Math.PI / 2 : 2 * Math.acos(1 - tolerance / radius);
    const steps = Math.ceil(Math.abs(sweep) / step);
    const start = vec2Scale(n1, distance);
    return Array.from({ length: steps - 1 }, (_, k) =>
      vec2Add(p, vec2Rotate(start, (sweep * (k + 1)) / steps)),
    );
  }
  // Longueur de l'onglet : 1 / cos(θ / 2) = √(2 / (1 + cos θ)), θ angle entre les normales.
  const cosine = vec2Dot(n1, n2);
  const factor = Math.sqrt(2 / Math.max(1 + cosine, Number.MIN_VALUE));
  if (join === EOffsetJoin.BEVEL || factor > miterLimit) return [];
  return [vec2Add(p, vec2Scale(vec2Normalize(vec2Add(n1, n2)), distance * factor))];
}

/**
 * Liaison d'un coin rentrant. Si le recul `|distance|·tan(θ / 2)` ne dépasse la moitié
 * d'aucun des deux côtés, on passe par le point d'intersection des côtés décalés : c'est la
 * frontière exacte, sans boucle parasite. La moitié, et non la longueur entière, parce qu'un
 * côté peut reculer à ses deux bouts : au-delà, il s'inverserait, et un carré rétréci plus
 * que son demi-côté deviendrait son symétrique par rapport au centre, de même orientation,
 * que les nombres d'enroulement ne sauraient plus éliminer. Sinon on passe par le sommet :
 * la boucle ainsi formée est intérieure et les nombres d'enroulement l'éliminent. Le point
 * d'intersection évite surtout, sur une courbe aplatie (virages minuscules), des pointes plus
 * fines que la précision du classement.
 *
 * @param p - Sommet.
 * @param neighbors - Sommets précédent et suivant.
 * @param normals - Normales à droite des côtés entrant et sortant.
 * @param distance - Distance signée.
 * @returns Les points de la liaison.
 */
function concaveLink(
  p: IVec2,
  neighbors: readonly [IVec2, IVec2],
  normals: readonly [IVec2, IVec2],
  distance: number,
): IVec2[] {
  const [n1, n2] = normals;
  const cosine = vec2Dot(n1, n2);
  const setback = Math.abs(distance) * Math.sqrt((1 - cosine) / (1 + cosine));
  const shortest = Math.min(vec2Distance(neighbors[0], p), vec2Distance(p, neighbors[1]));
  if (setback > shortest / 2) {
    return [vec2Add(p, vec2Scale(n1, distance)), p, vec2Add(p, vec2Scale(n2, distance))];
  }
  const factor = Math.sqrt(2 / (1 + cosine));
  return [vec2Add(p, vec2Scale(vec2Normalize(vec2Add(n1, n2)), distance * factor))];
}

/**
 * Décalage brut d'un polygone fermé (Chen et McMains, « Polygon offsetting by computing
 * winding numbers », 2005) : chaque côté est translaté de `distance` sur sa normale à
 * droite ; aux coins saillants (côté décalé à l'extérieur du virage), une jointure comble
 * l'écart ; aux coins rentrants, les deux côtés décalés sont reliés (voir `concaveLink`).
 * Le polygone obtenu se recoupe ; ses boucles parasites sont éliminées ensuite par les
 * nombres d'enroulement (voir `boundaryLoops`).
 *
 * @param polygon - Sommets distincts consécutifs d'un polygone fermé (au moins 2).
 * @param options - Distance, jointure, limite d'onglet et tolérance.
 * @returns Le polygone décalé brut.
 * @internal
 */
export function rawOffset(polygon: readonly IVec2[], options: IRawOffsetOptions): IVec2[] {
  const { distance } = options;
  const count = polygon.length;
  return polygon.flatMap((p, index) => {
    const previous = itemAt(polygon, (index - 1 + count) % count);
    const next = itemAt(polygon, (index + 1) % count);
    const e1 = vec2Normalize(vec2Sub(p, previous));
    const e2 = vec2Normalize(vec2Sub(next, p));
    const n1 = rightNormal(e1);
    const n2 = rightNormal(e2);
    const a = vec2Add(p, vec2Scale(n1, distance));
    const b = vec2Add(p, vec2Scale(n2, distance));
    const turn = Math.atan2(vec2Cross(e1, e2), vec2Dot(e1, e2));
    if (Math.abs(turn) < STRAIGHT) return [b];
    const reversal = Math.abs(turn) > Math.PI - STRAIGHT;
    if (!reversal && distance * turn < 0) {
      return concaveLink(p, [previous, next], [n1, n2], distance);
    }
    const sweep = reversal ? Math.PI * Math.sign(distance) : turn;
    return [a, ...joinPoints(p, [n1, n2], sweep, options), b];
  });
}
