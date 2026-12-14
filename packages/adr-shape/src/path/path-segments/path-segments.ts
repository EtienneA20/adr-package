import { itemAt } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { vec2Add } from "../../vector";
import type { IAnchor } from "../anchor";
import { anchorIndex } from "../anchor-index";
import type { IPath } from "../path-model";

/** Segments calculés une fois par tracé (immuable). */
const SEGMENTS = new WeakMap<IPath, readonly ICubicBezier[]>();

/**
 * Segment entre deux ancres, en coordonnées absolues.
 *
 * @param from - Ancre de départ.
 * @param to - Ancre d'arrivée.
 * @returns Le segment cubique.
 */
function segmentBetween(from: IAnchor, to: IAnchor): ICubicBezier {
  return {
    p0: from.position,
    p1: vec2Add(from.position, from.handleOut),
    p2: vec2Add(to.position, to.handleIn),
    p3: to.position,
  };
}

/**
 * Nombre de segments d'un tracé : `n − 1` pour un tracé ouvert de `n` ancres, `n` pour un
 * tracé fermé (0 sans ancre).
 *
 * @param path - Tracé.
 * @returns Le nombre de segments.
 * @example
 * ```ts
 * segmentCount(createPolylinePath([vec2(0, 0), vec2(1, 0), vec2(0, 1)])); // 3 (fermé)
 * ```
 * @since 0.1.0
 */
export function segmentCount(path: IPath): number {
  const count = path.anchors.length;
  if (count === 0) return 0;
  return path.closed ? count : count - 1;
}

/**
 * Tous les segments d'un tracé, dans l'ordre, en coordonnées absolues. Le segment `i` part
 * de l'ancre `i`. Le résultat est mis en cache pour ce tracé.
 *
 * @param path - Tracé.
 * @returns Les segments cubiques.
 * @example
 * ```ts
 * const total = pathSegments(path).reduce((sum, segment) => sum + bezierLength(segment), 0);
 * ```
 * @since 0.1.0
 */
export function pathSegments(path: IPath): readonly ICubicBezier[] {
  const cached = SEGMENTS.get(path);
  if (cached) return cached;
  const { anchors } = path;
  const segments = Array.from({ length: segmentCount(path) }, (_, index) =>
    segmentBetween(itemAt(anchors, index), itemAt(anchors, (index + 1) % anchors.length)),
  );
  SEGMENTS.set(path, segments);
  return segments;
}

/**
 * Segment qui part d'une ancre, en coordonnées absolues.
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant de l'ancre de départ.
 * @returns Le segment cubique.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_PATH` si
 * c'est la dernière ancre d'un tracé ouvert (aucun segment n'en part).
 * @example
 * ```ts
 * const segment = pathSegment(path, "a1");
 * bezierPoint(segment, 0.5);
 * ```
 * @since 0.1.0
 */
export function pathSegment(path: IPath, anchorId: string): ICubicBezier {
  const segment = pathSegments(path)[anchorIndex(path, anchorId)];
  if (!segment) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      `Aucun segment ne part de l'ancre « ${anchorId} » : c'est la fin d'un tracé ouvert.`,
      { anchorId },
    );
  }
  return segment;
}
