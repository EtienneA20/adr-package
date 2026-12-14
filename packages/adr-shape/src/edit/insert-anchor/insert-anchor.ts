import { itemAt } from "../../assert";
import { isBezierLinear, splitBezier } from "../../bezier";
import { createAnchor, type IIdOptions } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import {
  EAnchorKind,
  resolveLocation,
  type IAnchor,
  type IArcOrigin,
  type IPath,
  type IPathLocation,
} from "../../path";
import { vec2Cross, vec2Dot, vec2Sub, type IVec2 } from "../../vector";
import type { IEditResult } from "../edit-result";
import { withoutArc } from "../update-anchor";

/**
 * Découpe une origine d'arc au point `point` du segment : l'angle de découpe est celui du
 * point vu du centre (le paramètre de la cubique n'est pas proportionnel à l'angle).
 *
 * @param arc - Origine d'arc du segment découpé.
 * @param point - Point de découpe, sur le segment.
 * @returns Les origines d'arc des deux moitiés.
 */
function splitArc(arc: IArcOrigin, point: IVec2): readonly [IArcOrigin, IArcOrigin] {
  const start = { x: Math.cos(arc.startAngle), y: Math.sin(arc.startAngle) };
  const direction = vec2Sub(point, arc.center);
  const angle = Math.atan2(vec2Cross(start, direction), vec2Dot(start, direction));
  const delta = Math.min(Math.max(angle, Math.min(0, arc.sweepAngle)), Math.max(0, arc.sweepAngle));
  return [
    { ...arc, sweepAngle: delta },
    { ...arc, startAngle: arc.startAngle + delta, sweepAngle: arc.sweepAngle - delta },
  ];
}

/**
 * Ancre avec une origine d'arc facultative.
 *
 * @param anchor - Ancre.
 * @param arc - Origine d'arc, ou `undefined` pour n'en garder aucune.
 * @returns L'ancre.
 */
function withArc(anchor: IAnchor, arc: IArcOrigin | undefined): IAnchor {
  const plain = withoutArc(anchor);
  return arc ? { ...plain, arc } : plain;
}

/**
 * Insère une ancre sur un segment sans changer la forme du tracé (découpe de de Casteljau) :
 * la courbe et son paramétrage sont conservés exactement.
 *
 * La nouvelle ancre est `SMOOTH` (`CORNER` sur un segment droit). Les poignées des deux
 * voisines sur ce segment sont raccourcies ; une voisine `SYMMETRIC` devient `SMOOTH`. Une
 * origine d'arc du segment est découpée en deux arcs, un par moitié.
 *
 * @param path - Tracé.
 * @param location - Position d'insertion, strictement à l'intérieur d'un segment.
 * @param options - Générateur de l'identifiant de la nouvelle ancre.
 * @returns Le nouveau tracé, l'identifiant de l'ancre insérée et le report des positions.
 * @throws {@link ShapeError} `INVALID_PARAMETER` si la position est sur une ancre existante
 * (`t` vaut 0 ou 1) ; voir aussi {@link resolveLocation}.
 * @example
 * ```ts
 * const { path: next, anchorId } = insertAnchor(path, closestPoint(path, pointer).location);
 * ```
 * @since 0.1.0
 */
export function insertAnchor(
  path: IPath,
  location: IPathLocation,
  options: IIdOptions = {},
): IEditResult & { readonly anchorId: string } {
  const { index, t, segment } = resolveLocation(path, location);
  if (t <= 0 || t >= 1) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PARAMETER,
      "Une ancre s'insère strictement à l'intérieur d'un segment (0 < t < 1).",
      { ...location },
    );
  }
  const [left, right] = splitBezier(segment, t);
  const anchors = [...path.anchors];
  const from = itemAt(anchors, index);
  const arcs = from.arc && splitArc(from.arc, left.p3);
  const relax = (kind: EAnchorKind): EAnchorKind =>
    kind === EAnchorKind.SYMMETRIC ? EAnchorKind.SMOOTH : kind;
  anchors[index] = withArc(
    { ...from, handleOut: vec2Sub(left.p1, left.p0), kind: relax(from.kind) },
    arcs?.[0],
  );
  const toIndex = (index + 1) % anchors.length;
  const to = itemAt(anchors, toIndex);
  anchors[toIndex] = { ...to, handleIn: vec2Sub(right.p2, right.p3), kind: relax(to.kind) };
  const inserted = createAnchor(left.p3, {
    createId: options.createId,
    handleIn: vec2Sub(left.p2, left.p3),
    handleOut: vec2Sub(right.p1, right.p0),
    kind: isBezierLinear(segment) ? EAnchorKind.CORNER : EAnchorKind.SMOOTH,
    ...(arcs && { arc: arcs[1] }),
  });
  anchors.splice(index + 1, 0, inserted);
  return {
    path: { ...path, anchors },
    anchorId: inserted.id,
    remapLocation: (old) => {
      if (old.anchorId !== from.id) return old;
      return old.t < t
        ? { anchorId: from.id, t: old.t / t }
        : { anchorId: inserted.id, t: (old.t - t) / (1 - t) };
    },
  };
}
