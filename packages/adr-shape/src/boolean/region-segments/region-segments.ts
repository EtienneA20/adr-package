import { itemAt } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import type { IIdOptions } from "../../create";
import { insertAnchor } from "../../edit";
import { closestPoint } from "../../measure";
import {
  flattenPath,
  pathSegments,
  samplePath,
  type IAnchor,
  type IPath,
  type IPathLocation,
} from "../../path";
import { windingIndex } from "../../polygon";
import { vec2Distance, vec2Dot } from "../../vector";
import { crossingPoints, JOIN_TOLERANCE } from "../crossing-points";

/** Aplatissement qui sert à savoir si un point est dans une région (mm). */
const INSIDE_TOLERANCE = 0.0005;

/**
 * Situation d'un segment par rapport à l'autre région. Un segment n'en change pas en chemin :
 * les tracés ont été coupés à tous leurs points communs.
 *
 * @internal
 */
export type SegmentSide = "inside" | "outside" | "same-edge" | "opposite-edge";

/**
 * Segment du bord d'une région, matière à gauche.
 *
 * @internal
 */
export interface IRegionSegment {
  /** Ancre de départ (position, poignée sortante, origine d'arc). */
  readonly from: IAnchor;
  /** Ancre d'arrivée (position, poignée entrante). */
  readonly to: IAnchor;
  /** Courbe. */
  readonly curve: ICubicBezier;
  /** Situation par rapport à l'autre région. */
  readonly side: SegmentSide;
}

/**
 * Coupe un tracé à des positions, sans changer sa forme. Une position confondue avec une ancre
 * ne crée rien.
 *
 * @param path - Tracé.
 * @param locations - Positions de coupe.
 * @param options - Générateur d'identifiants.
 * @returns Le tracé coupé.
 */
function splitAt(path: IPath, locations: readonly IPathLocation[], options: IIdOptions): IPath {
  let current = path;
  let pending = [...locations];
  for (let next = pending.shift(); next; next = pending.shift()) {
    const { point } = samplePath(current, next);
    const isAnchor = current.anchors.some(
      ({ position }) => vec2Distance(position, point) <= JOIN_TOLERANCE,
    );
    if (isAnchor) continue;
    const { path: split, remapLocation } = insertAnchor(current, next, options);
    current = split;
    pending = pending.map(remapLocation).filter((location) => location !== undefined);
  }
  return current;
}

/**
 * Coupe les bords de deux régions à leurs points communs.
 *
 * @param a - Tracés de la première région.
 * @param b - Tracés de la seconde.
 * @param options - Générateur d'identifiants.
 * @returns Les tracés coupés des deux régions.
 * @internal
 */
export function splitRegions(
  a: readonly IPath[],
  b: readonly IPath[],
  options: IIdOptions,
): readonly [IPath[], IPath[]] {
  const cutsA = a.map((): IPathLocation[] => []);
  const cutsB = b.map((): IPathLocation[] => []);
  a.forEach((pathA, indexA) => {
    b.forEach((pathB, indexB) => {
      for (const { onA, onB } of crossingPoints(pathA, pathB)) {
        itemAt(cutsA, indexA).push(onA);
        itemAt(cutsB, indexB).push(onB);
      }
    });
  });
  return [
    a.map((path, index) => splitAt(path, itemAt(cutsA, index), options)),
    b.map((path, index) => splitAt(path, itemAt(cutsB, index), options)),
  ];
}

/**
 * Segments du bord d'une région et leur situation par rapport à une autre.
 *
 * @param paths - Tracés de la région, coupés par `splitRegions`.
 * @param others - Tracés de l'autre région.
 * @returns Les segments.
 * @internal
 */
export function regionSegments(
  paths: readonly IPath[],
  others: readonly IPath[],
): IRegionSegment[] {
  const winding = windingIndex(
    others.map((path) => [...flattenPath(path, { tolerance: INSIDE_TOLERANCE }).points]),
  );
  const sideOf = (path: IPath, from: IAnchor): SegmentSide => {
    const { point, tangent } = samplePath(path, { anchorId: from.id, t: 0.5 });
    for (const other of others) {
      const { location, distance } = closestPoint(other, point);
      if (distance > JOIN_TOLERANCE) continue;
      const sameWay = vec2Dot(tangent, samplePath(other, location).tangent) > 0;
      return sameWay ? "same-edge" : "opposite-edge";
    }
    return winding(point) > 0 ? "inside" : "outside";
  };
  return paths.flatMap((path) =>
    pathSegments(path).map((curve, index) => {
      const from = itemAt(path.anchors, index);
      const to = itemAt(path.anchors, (index + 1) % path.anchors.length);
      return { from, to, curve, side: sideOf(path, from) };
    }),
  );
}
