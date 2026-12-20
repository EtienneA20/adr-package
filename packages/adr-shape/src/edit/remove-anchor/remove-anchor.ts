import { itemAt } from "../../assert";
import { bezierPoint, bezierSample, isBezierLinear, type ICubicBezier } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { fitCubic } from "../../least-squares";
import { closestPoint, type IPrecisionOptions } from "../../measure";
import {
  EAnchorKind,
  pathSegments,
  samplePath,
  type IAnchor,
  type IPath,
  type IPathLocation,
} from "../../path";
import { vec2Scale, vec2Sub, type IVec2 } from "../../vector";
import type { IEditResult } from "../edit-result";
import { locateAnchor, relaxedKind, withoutArc } from "../update-anchor";

/** Points échantillonnés par segment retiré pour l'ajustement. */
const SAMPLES_PER_SEGMENT = 16;

/**
 * Cubique unique qui remplace deux segments consécutifs : droite si les deux sont droits,
 * sinon ajustement par moindres carrés (Schneider) aux tangentes extrêmes conservées.
 *
 * @param first - Segment qui arrive à l'ancre retirée.
 * @param second - Segment qui en repart.
 * @returns La cubique de remplacement.
 */
function mergeSegments(first: ICubicBezier, second: ICubicBezier): ICubicBezier {
  if (isBezierLinear(first) && isBezierLinear(second)) {
    return { p0: first.p0, p1: first.p0, p2: second.p3, p3: second.p3 };
  }
  const points = [first, second].flatMap((segment, rank) =>
    Array.from({ length: SAMPLES_PER_SEGMENT }, (_, step) =>
      bezierPoint(segment, (step + rank) / SAMPLES_PER_SEGMENT),
    ),
  );
  points.unshift(first.p0);
  const start = bezierSample(first, 0).tangent;
  const end = vec2Scale(bezierSample(second, 1).tangent, -1);
  return fitCubic(points, start, end).curve;
}

/**
 * Ancre dont une poignée change de longueur ; son type est assoupli si besoin.
 *
 * @param anchor - Ancre.
 * @param side - Poignée modifiée.
 * @param handle - Nouvelle poignée.
 * @returns L'ancre modifiée.
 */
function withHandle(anchor: IAnchor, side: "handleIn" | "handleOut", handle: IVec2): IAnchor {
  const zero = handle.x === 0 && handle.y === 0;
  const kind = zero && anchor.kind === EAnchorKind.SHARP ? anchor.kind : relaxedKind(anchor.kind);
  return { ...anchor, [side]: handle, kind };
}

/**
 * Retire une extrémité d'un tracé ouvert : le segment qui la touche disparaît.
 *
 * @param path - Tracé ouvert.
 * @param index - Index de l'extrémité.
 * @returns Le résultat de l'édition.
 */
function removeEndpoint(path: IPath, index: number): IEditResult {
  const anchors = path.anchors.filter((_, rank) => rank !== index);
  const lost = index === 0 ? itemAt(path.anchors, 0).id : itemAt(path.anchors, index - 1).id;
  const removed = itemAt(path.anchors, index).id;
  if (index !== 0) anchors[anchors.length - 1] = withoutArc(itemAt(anchors, -1));
  return {
    path: { ...path, anchors },
    remapLocation: (old) => {
      if (old.anchorId === removed) return undefined;
      return old.anchorId === lost && (index === 0 || old.t > 0) ? undefined : old;
    },
  };
}

/**
 * Retire une ancre intérieure (ou une ancre d'un tracé fermé) en fusionnant ses deux segments.
 *
 * @param path - Tracé.
 * @param index - Index de l'ancre.
 * @param precision - Précision du report des positions (mm).
 * @returns Le résultat de l'édition.
 */
function removeInterior(path: IPath, index: number, precision: number | undefined): IEditResult {
  const count = path.anchors.length;
  const before = (index - 1 + count) % count;
  const after = (index + 1) % count;
  const segments = pathSegments(path);
  const merged = mergeSegments(itemAt(segments, before), itemAt(segments, index));
  const anchors = [...path.anchors];
  const prev = withHandle(
    withoutArc(itemAt(anchors, before)),
    "handleOut",
    vec2Sub(merged.p1, merged.p0),
  );
  const next = withHandle(itemAt(anchors, after), "handleIn", vec2Sub(merged.p2, merged.p3));
  anchors[before] = prev;
  anchors[after] = next;
  anchors.splice(index, 1);
  const removed = itemAt(path.anchors, index).id;
  const bridge: IPath = { anchors: [prev, next], closed: false };
  return {
    path: { ...path, anchors },
    remapLocation: (old: IPathLocation) => {
      const onMerged = old.anchorId === removed || (old.anchorId === prev.id && old.t > 0);
      if (!onMerged) return old;
      return closestPoint(bridge, samplePath(path, old).point, { precision }).location;
    },
  };
}

/**
 * Retire une ancre d'un tracé.
 *
 * Une extrémité d'un tracé ouvert part avec son segment. Une autre ancre fusionne ses deux
 * segments en une seule cubique : une droite si les deux étaient droits, sinon la cubique la
 * plus proche au sens des moindres carrés, aux tangentes extrêmes conservées (Schneider,
 * Graphics Gems, 1990). Les positions sur les segments fusionnés sont reportées par
 * projection sur la nouvelle cubique.
 *
 * @param path - Tracé ouvert d'au moins 3 ancres, ou fermé d'au moins 4.
 * @param anchorId - Identifiant de l'ancre à retirer.
 * @param options - Précision du report des positions (voir `closestPoint`).
 * @returns Le nouveau tracé et le report des positions (`undefined` pour une position d'un
 *   segment disparu).
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_PATH` si le
 * tracé garderait moins de 2 ancres (3 s'il est fermé : à deux, il n'entourerait plus rien).
 * @example
 * ```ts
 * const { path: next, remapLocation } = removeAnchor(path, selectedId);
 * ```
 * @since 0.1.0
 */
export function removeAnchor(
  path: IPath,
  anchorId: string,
  options: IPrecisionOptions = {},
): IEditResult {
  const { index } = locateAnchor(path, anchorId);
  const count = path.anchors.length;
  if (count <= (path.closed ? 3 : 2)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      path.closed
        ? "Un contour fermé garde au moins trois ancres."
        : "Un tracé garde au moins deux ancres.",
      { anchorId },
    );
  }
  if (!path.closed && (index === 0 || index === count - 1)) return removeEndpoint(path, index);
  return removeInterior(path, index, options.precision);
}
