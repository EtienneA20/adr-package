import { defined, itemAt } from "../../assert";
import { createAnchor } from "../../create";
import type { IAnchor } from "../../path";
import type { SvgPathSegment } from "../../svg-path-data";
import { vec2Equals, vec2Sub, type IVec2 } from "../../vector";
import { svgArcAnchors } from "../svg-arc-anchors";

/** Sous-tracé lu, en unités utilisateur (identifiants d'ancres provisoires). */
interface IRawSubpath {
  readonly anchors: readonly IAnchor[];
  readonly closed: boolean;
}

/** Sous-tracés d'un élément et nature de ses arcs. */
interface IBuiltSubpaths {
  readonly subpaths: readonly IRawSubpath[];
  /** Au moins un arc non circulaire (`rx ≠ ry`), approché par des cubiques. */
  readonly elliptic: boolean;
}

/** Construction en cours. */
interface IBuilder {
  readonly subpaths: IRawSubpath[];
  anchors: IAnchor[];
  elliptic: boolean;
  readonly tolerance: number;
}

/**
 * Ancre sans poignée.
 *
 * @param position - Position.
 * @returns L'ancre (identifiant provisoire).
 */
function pointAnchor(position: IVec2): IAnchor {
  return createAnchor(position, { createId: () => "" });
}

/**
 * Termine le sous-tracé courant. Un sous-tracé qui revient à son départ est fermé (même sans
 * `Z`, comme le dessinent bien des logiciels) et sa dernière ancre se fond dans la première ;
 * moins de deux ancres ne font pas un tracé.
 *
 * @param builder - Construction.
 * @param closing - Le sous-tracé se termine par `Z`.
 */
function finish(builder: IBuilder, closing: boolean): void {
  const anchors = builder.anchors;
  builder.anchors = [];
  if (anchors.length < 2) return;
  const first = itemAt(anchors, 0);
  const last = itemAt(anchors, -1);
  const returns = vec2Equals(first.position, last.position);
  if (returns) {
    anchors[0] = { ...first, handleIn: last.handleIn };
    anchors.pop();
  }
  if (anchors.length >= 2) builder.subpaths.push({ anchors, closed: closing || returns });
}

/**
 * Ajoute un arc au sous-tracé courant : la première ancre de l'arc se fond dans la dernière
 * du sous-tracé, à qui elle donne sa poignée sortante et son origine d'arc.
 *
 * @param builder - Construction.
 * @param segment - Arc.
 * @param last - Dernière ancre.
 */
function appendArc(
  builder: IBuilder,
  segment: Extract<SvgPathSegment, { kind: "arc" }>,
  last: IAnchor,
): void {
  const arcs = svgArcAnchors(last.position, segment, builder.tolerance);
  const head = itemAt(arcs, 0);
  builder.elliptic ||= segment.rx !== segment.ry;
  builder.anchors[builder.anchors.length - 1] = {
    ...last,
    handleOut: head.handleOut,
    ...(head.arc ? { arc: head.arc } : {}),
  };
  builder.anchors.push(...arcs.slice(1));
}

/**
 * Ajoute un segment au sous-tracé courant (qui a au moins une ancre).
 *
 * @param builder - Construction.
 * @param segment - Segment de tracé (pas un déplacement ni une fermeture).
 * @param last - Dernière ancre.
 */
function append(
  builder: IBuilder,
  segment: Exclude<SvgPathSegment, { kind: "move" } | { kind: "close" }>,
  last: IAnchor,
): void {
  const { anchors } = builder;
  const from = last.position;
  if (segment.kind === "line") {
    if (!vec2Equals(segment.to, from)) anchors.push(pointAnchor(segment.to));
  } else if (segment.kind === "cubic") {
    const { c1, c2, to } = segment;
    if (vec2Equals(to, from) && vec2Equals(c1, from) && vec2Equals(c2, to)) return;
    anchors[anchors.length - 1] = { ...last, handleOut: vec2Sub(c1, from) };
    anchors.push({ ...pointAnchor(to), handleIn: vec2Sub(c2, to) });
  } else appendArc(builder, segment, last);
}

/**
 * Assemble les segments d'un élément en sous-tracés d'ancres : droites, cubiques (poignées
 * relatives) et arcs (voir `svgArcAnchors`). Les segments de longueur nulle sont omis.
 *
 * @param segments - Segments normalisés (unités utilisateur).
 * @param tolerance - Écart maximal de l'approximation des arcs (unités utilisateur).
 * @returns Les sous-tracés, ouverts ou fermés, et la présence d'arcs elliptiques.
 * @internal
 */
export function buildSubpaths(
  segments: readonly SvgPathSegment[],
  tolerance: number,
): IBuiltSubpaths {
  const builder: IBuilder = { subpaths: [], anchors: [], elliptic: false, tolerance };
  for (const segment of segments) {
    const last = builder.anchors.at(-1);
    if (segment.kind === "move") {
      finish(builder, false);
      builder.anchors.push(pointAnchor(segment.to));
    } else if (segment.kind === "close") finish(builder, true);
    else append(builder, segment, defined(last, "point courant"));
  }
  finish(builder, false);
  return { subpaths: builder.subpaths, elliptic: builder.elliptic };
}
