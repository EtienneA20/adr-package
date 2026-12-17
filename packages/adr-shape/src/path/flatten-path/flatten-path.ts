import { assertPositive, itemAt } from "../../assert";
import {
  flattenBezier,
  type ICubicBezier,
  type IFlattenedBezier,
  type IFlattenOptions,
} from "../../bezier";
import { DEFAULT_FLATTEN_TOLERANCE } from "../../units";
import type { IVec2 } from "../../vector";
import type { IAnchor } from "../anchor";
import type { IPathLocation } from "../path-location";
import type { IPath } from "../path-model";
import { pathSegments } from "../path-segments";

/**
 * Polyligne issue de l'aplatissement d'un tracé ; chaque point garde sa position sur le
 * tracé, pour localiser un problème ou retrouver un paramètre.
 *
 * @example
 * ```ts
 * const { points, locations } = flattenPath(path);
 * ```
 * @since 0.1.0
 */
export interface IFlattenedPath {
  /** Points de la polyligne. Pour un tracé fermé, le premier point n'est pas répété à la fin. */
  readonly points: readonly IVec2[];
  /** Position sur le tracé de chaque point (même longueur que `points`). */
  readonly locations: readonly IPathLocation[];
  /** Fermé : un dernier côté relie le dernier point au premier. */
  readonly closed: boolean;
}

/**
 * Aplatissements déjà calculés, par paire d'ancres puis par tolérance. Les ancres sont
 * immuables et partagées entre les versions successives d'un tracé : pendant un glisser, seuls
 * les deux segments de l'ancre déplacée sont recalculés.
 */
const CACHE = new WeakMap<IAnchor, WeakMap<IAnchor, Map<number, IFlattenedBezier>>>();

/**
 * Aplatissement d'un segment, lu dans le cache ou calculé.
 *
 * @param path - Tracé.
 * @param index - Index du segment.
 * @param curve - Segment (passé par l'appelant : le recalculer par `pathSegments` à chaque
 * segment rendait l'aplatissement quadratique en nombre de segments).
 * @param tolerance - Tolérance (mm).
 * @returns La polyligne du segment.
 */
function flattenSegment(
  path: IPath,
  index: number,
  curve: ICubicBezier,
  tolerance: number,
): IFlattenedBezier {
  const from = itemAt(path.anchors, index);
  const to = itemAt(path.anchors, (index + 1) % path.anchors.length);
  let byEnd = CACHE.get(from);
  if (!byEnd) {
    byEnd = new WeakMap();
    CACHE.set(from, byEnd);
  }
  let byTolerance = byEnd.get(to);
  if (!byTolerance) {
    byTolerance = new Map();
    byEnd.set(to, byTolerance);
  }
  let flattened = byTolerance.get(tolerance);
  if (!flattened) {
    flattened = flattenBezier(curve, { tolerance });
    byTolerance.set(tolerance, flattened);
  }
  return flattened;
}

/**
 * Aplatit un tracé en polyligne, à une tolérance garantie (voir `flattenBezier`).
 *
 * Résultat mis en cache par segment : rappeler la fonction sur un tracé modifié ne recalcule
 * que les segments dont une ancre a changé.
 *
 * @param path - Tracé.
 * @param options - Tolérance d'aplatissement.
 * @returns Les points, leurs positions sur le tracé et l'indicateur de fermeture.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la tolérance n'est pas strictement positive.
 * @example
 * ```ts
 * const { points } = flattenPath(path, { tolerance: 0.05 });
 * context.moveTo(points[0].x, points[0].y);
 * ```
 * @since 0.1.0
 */
export function flattenPath(path: IPath, options: IFlattenOptions = {}): IFlattenedPath {
  const tolerance = options.tolerance ?? DEFAULT_FLATTEN_TOLERANCE;
  assertPositive(tolerance, "tolerance");
  const points: IVec2[] = [];
  const locations: IPathLocation[] = [];
  pathSegments(path).forEach((curve, index) => {
    const anchorId = itemAt(path.anchors, index).id;
    const segment = flattenSegment(path, index, curve, tolerance);
    // Le dernier point d'un segment est le premier du suivant : on ne le garde qu'une fois.
    for (let point = 0; point < segment.points.length - 1; point++) {
      points.push(itemAt(segment.points, point));
      locations.push({ anchorId, t: itemAt(segment.params, point) });
    }
  });
  const last = path.anchors.at(-1);
  if (!path.closed && last) {
    points.push(last.position);
    locations.push({ anchorId: last.id, t: 0 });
  }
  return { points, locations, closed: path.closed };
}
