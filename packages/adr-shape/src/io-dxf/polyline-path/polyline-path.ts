import { itemAt } from "../../assert";
import { createAnchor, createArcPath, createPath } from "../../create";
import { appendAnchors } from "../../io-shared";
import type { IAnchor, IPath } from "../../path";
import { vec2Distance, type IVec2 } from "../../vector";
import { bulgeArc } from "../bulge-arc";

/**
 * Sommet d'une polyligne DXF : position et renflement du segment qui en part.
 *
 * @internal
 */
export interface IPolylineVertex {
  readonly position: IVec2;
  readonly bulge: number;
}

/** Distance sous laquelle deux sommets consécutifs sont confondus (mm). */
const SAME_POINT = 1e-9;

/** Renflement sous lequel un segment est droit. */
const STRAIGHT = 1e-12;

/**
 * Sommets sans doublon consécutif ; pour une polyligne fermée, sans le dernier s'il répète le
 * premier (certains logiciels l'écrivent deux fois).
 *
 * @param vertices - Sommets.
 * @param closed - Polyligne fermée.
 * @returns Les sommets distincts.
 */
function distinct(vertices: readonly IPolylineVertex[], closed: boolean): IPolylineVertex[] {
  const kept = vertices.filter(
    (vertex, index) =>
      index === 0 ||
      vec2Distance(vertex.position, itemAt(vertices, index - 1).position) > SAME_POINT,
  );
  const first = kept[0];
  const last = kept.at(-1);
  const repeated =
    closed &&
    kept.length > 1 &&
    first !== undefined &&
    last !== undefined &&
    vec2Distance(first.position, last.position) <= SAME_POINT;
  return repeated ? kept.slice(0, -1) : kept;
}

/**
 * Ancres d'un segment : ses deux extrémités pour un segment droit, l'arc découpé sinon (aux
 * extrémités exactes).
 *
 * @param from - Sommet de départ (porte le renflement).
 * @param to - Position d'arrivée.
 * @param tolerance - Écart maximal de l'arc (mm).
 * @param createId - Générateur d'identifiants.
 * @returns Les ancres, de la première à la dernière extrémité.
 */
function segmentAnchors(
  from: IPolylineVertex,
  to: IVec2,
  tolerance: number,
  createId: () => string,
): IAnchor[] {
  if (Math.abs(from.bulge) < STRAIGHT) {
    return [createAnchor(from.position, { createId }), createAnchor(to, { createId })];
  }
  const { anchors } = createArcPath(bulgeArc(from.position, to, from.bulge), {
    tolerance,
    createId,
  });
  const last = anchors.length - 1;
  return anchors.map((anchor, index) => {
    if (index === 0) return { ...anchor, position: from.position };
    return index === last ? { ...anchor, position: to } : anchor;
  });
}

/**
 * Tracé d'une polyligne DXF à renflements : segments droits et arcs de cercle exacts (origine
 * d'arc posée). Une polyligne fermée soude son dernier segment à son premier sommet.
 *
 * @param vertices - Sommets, dans l'ordre.
 * @param closed - Polyligne fermée.
 * @param tolerance - Écart maximal des arcs (mm).
 * @param createId - Générateur d'identifiants.
 * @returns Le tracé, ou `undefined` s'il a moins de deux sommets distincts.
 * @internal
 */
export function polylinePath(
  vertices: readonly IPolylineVertex[],
  closed: boolean,
  tolerance: number,
  createId: () => string,
): IPath | undefined {
  const points = distinct(vertices, closed);
  if (points.length < 2) return undefined;
  const count = closed ? points.length : points.length - 1;
  let anchors: IAnchor[] = [];
  for (let index = 0; index < count; index++) {
    const from = itemAt(points, index);
    const to = itemAt(points, (index + 1) % points.length).position;
    const piece = segmentAnchors(from, to, tolerance, createId);
    if (index === 0) anchors = [...piece];
    else appendAnchors(anchors, piece);
  }
  if (!closed) return createPath(anchors, false);
  const last = itemAt(anchors, anchors.length - 1);
  const first = { ...itemAt(anchors, 0), handleIn: last.handleIn };
  return createPath([first, ...anchors.slice(1, -1)], true);
}
