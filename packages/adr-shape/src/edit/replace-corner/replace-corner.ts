import { itemAt } from "../../assert";
import { bezierPoint, isBezierLinear, type ICubicBezier } from "../../bezier";
import type { IIdOptions } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { closestPoint } from "../../measure";
import { pathSegments, samplePath, type IPath } from "../../path";
import { vec2Cross, vec2Distance, vec2Dot, type IVec2 } from "../../vector";
import type { IEditResult } from "../edit-result";
import { insertAnchor } from "../insert-anchor";
import { cutKind, locateAnchor } from "../update-anchor";

/** Virage sous lequel une ancre ne forme pas un coin (radians). */
const MIN_TURN = 1e-3;

/** Paramètre sous lequel une coupe tombe sur l'ancre voisine. */
const END_PARAMETER = 1e-6;

/** Échantillons qui encadrent un point à une distance du coin. */
const SAMPLES = 32;

/** Dichotomies : l'intervalle est divisé par 2⁵⁰. */
const BISECTIONS = 50;

/**
 * Coin d'un tracé : ses deux segments et l'angle du virage.
 *
 * @internal
 */
export interface ICorner {
  /** Position du coin. */
  readonly point: IVec2;
  /** Segment qui arrive au coin. */
  readonly incoming: ICubicBezier;
  /** Segment qui en repart. */
  readonly outgoing: ICubicBezier;
  /** Angle du virage (radians, positif vers la gauche), entre −π et π. */
  readonly turn: number;
}

/**
 * Coin formé par une ancre.
 *
 * @param path - Tracé.
 * @param anchorId - Ancre.
 * @returns Le coin.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_ARGUMENT` si
 * elle est à une extrémité du tracé, ou si le tracé y passe sans virage ou y revient sur lui-même.
 * @internal
 */
export function cornerAt(path: IPath, anchorId: string): ICorner {
  const { index, anchor } = locateAnchor(path, anchorId);
  const segments = pathSegments(path);
  const before = path.closed && index === 0 ? segments.length - 1 : index - 1;
  if (before < 0 || index >= segments.length) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "L'extrémité d'un tracé ouvert n'est pas un coin.",
      { anchorId },
    );
  }
  const from = samplePath(path, { anchorId: itemAt(path.anchors, before).id, t: 1 }).tangent;
  const to = samplePath(path, { anchorId, t: 0 }).tangent;
  const turn = Math.atan2(vec2Cross(from, to), vec2Dot(from, to));
  if (Math.abs(turn) < MIN_TURN || Math.abs(turn) > Math.PI - MIN_TURN) {
    throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, "Cette ancre n'est pas un coin.", {
      anchorId,
    });
  }
  return {
    point: anchor.position,
    incoming: itemAt(segments, before),
    outgoing: itemAt(segments, index),
    turn,
  };
}

/**
 * Paramètre du point d'un segment situé à une distance du coin dont il part, le plus proche du
 * coin.
 *
 * @param segment - Segment, parcouru depuis le coin.
 * @param distance - Distance au coin (mm).
 * @returns Le paramètre, ou `undefined` si le segment ne va pas si loin.
 * @internal
 */
export function parameterAtDistance(segment: ICubicBezier, distance: number): number | undefined {
  const far = (t: number): boolean => vec2Distance(bezierPoint(segment, t), segment.p0) >= distance;
  const step = Array.from({ length: SAMPLES }, (_, index) => (index + 1) / SAMPLES).find(far);
  if (step === undefined) return undefined;
  let [low, high] = [step - 1 / SAMPLES, step];
  for (let turn = 0; turn < BISECTIONS; turn++) {
    const middle = (low + high) / 2;
    if (far(middle)) high = middle;
    else low = middle;
  }
  return high;
}

/** Poignée rentrée. */
const RETRACTED: IVec2 = { x: 0, y: 0 };

/**
 * Coupe d'un coin.
 *
 * @internal
 */
export interface ICornerCut {
  /** Paramètre de coupe du segment entrant. */
  readonly incoming: number;
  /** Paramètre de coupe du segment sortant. */
  readonly outgoing: number;
  /** Raccord, de la première coupe à la seconde. */
  readonly bridge: IPath;
}

/**
 * Remplace un coin par un tracé qui relie deux points de ses segments. Les positions de la
 * partie coupée sont reportées par projection sur le raccord.
 *
 * @param path - Tracé.
 * @param anchorId - Ancre du coin.
 * @param cut - Paramètres de coupe des deux segments, et raccord de l'une à l'autre.
 * @param options - Générateur des identifiants des deux ancres de coupe.
 * @returns Le nouveau tracé et le report des positions.
 * @internal
 */
export function replaceCorner(
  path: IPath,
  anchorId: string,
  cut: ICornerCut,
  options: IIdOptions,
): IEditResult {
  const { bridge } = cut;
  const { index } = locateAnchor(path, anchorId);
  const segments = pathSegments(path);
  const last = path.anchors.length - 1;
  const previous = itemAt(path.anchors, index === 0 ? last : index - 1);
  const identity: IEditResult = { path, remapLocation: (location) => location };
  // Une coupe au bout du segment garde l'ancre voisine.
  const cutsOut = cut.outgoing < 1 - END_PARAMETER;
  const cutsIn = cut.incoming > END_PARAMETER;
  const second = cutsOut ? insertAnchor(path, { anchorId, t: cut.outgoing }, options) : identity;
  const first = cutsIn
    ? insertAnchor(second.path, { anchorId: previous.id, t: cut.incoming }, options)
    : { ...identity, path: second.path };
  const anchors = [...first.path.anchors];
  const corner = anchors.findIndex(({ id }) => id === anchorId);
  const before = corner === 0 ? anchors.length - 1 : corner - 1;
  const after = (corner + 1) % anchors.length;
  // Couper un segment droit laisse une poignée alignée sur lui : elle est rentrée.
  const straightIn = cutsIn && isBezierLinear(itemAt(segments, index === 0 ? last : index - 1));
  const straightOut = cutsOut && isBezierLinear(itemAt(segments, index));
  const [start, end] = [itemAt(bridge.anchors, 0), itemAt(bridge.anchors, -1)];
  const entry = itemAt(anchors, before);
  const handleIn = straightIn ? RETRACTED : entry.handleIn;
  anchors[before] = {
    ...start,
    id: entry.id,
    position: entry.position,
    handleIn,
    kind: cutKind(handleIn, start.handleOut),
  };
  const exit = itemAt(anchors, after);
  const handleOut = straightOut ? RETRACTED : exit.handleOut;
  anchors[after] = {
    ...exit,
    handleIn: end.handleIn,
    handleOut,
    kind: cutKind(end.handleIn, handleOut),
  };
  anchors.splice(corner, 1, ...bridge.anchors.slice(1, -1));
  const next: IPath = { ...path, anchors };
  return {
    path: next,
    remapLocation: (old) => {
      const onIncoming = old.anchorId === previous.id;
      const onOutgoing = old.anchorId === anchorId;
      const isCutOff = onOutgoing ? old.t < cut.outgoing : onIncoming && old.t > cut.incoming;
      const isStraightened =
        old.t > 0 && ((onIncoming && straightIn) || (onOutgoing && straightOut));
      if (isCutOff || isStraightened)
        return closestPoint(next, samplePath(path, old).point).location;
      const moved = second.remapLocation(old);
      return moved && first.remapLocation(moved);
    },
  };
}
