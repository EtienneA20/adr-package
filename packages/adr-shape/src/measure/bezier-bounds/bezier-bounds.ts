import type { ICubicBezier } from "../../bezier";
import { pathSegments, type IPath } from "../../path";
import type { IBounds } from "../bounds";
import { cubicRange } from "../cubic-range";
import { nonEmptyAnchors } from "../non-empty-path";

/**
 * Boîte englobante exacte d'un segment de Bézier cubique (extremums par les racines de la
 * dérivée, sans échantillonnage). Plus serrée que la boîte des points de contrôle.
 *
 * @param curve - Segment.
 * @returns La boîte englobante (mm).
 * @example
 * ```ts
 * const curve = { p0: vec2(0, 0), p1: vec2(0, 10), p2: vec2(10, 10), p3: vec2(10, 0) };
 * bezierBounds(curve); // { minX: 0, minY: 0, maxX: 10, maxY: 7.5 }
 * ```
 * @since 0.1.0
 */
export function bezierBounds(curve: ICubicBezier): IBounds {
  const { p0, p1, p2, p3 } = curve;
  const [minX, maxX] = cubicRange([p0.x, p1.x, p2.x, p3.x]);
  const [minY, maxY] = cubicRange([p0.y, p1.y, p2.y, p3.y]);
  return { minX, minY, maxX, maxY };
}

/**
 * Boîte englobante exacte d'un tracé (segment de fermeture compris).
 *
 * @param path - Tracé, avec au moins une ancre.
 * @returns La boîte englobante (mm) ; réduite à un point pour une seule ancre.
 * @throws {@link ShapeError} `INVALID_PATH` si le tracé n'a aucune ancre.
 * @example
 * ```ts
 * const { minX, minY, maxX, maxY } = pathBounds(path);
 * ```
 * @since 0.1.0
 */
export function pathBounds(path: IPath): IBounds {
  const [{ position }] = nonEmptyAnchors(path);
  const start: IBounds = { minX: position.x, minY: position.y, maxX: position.x, maxY: position.y };
  return pathSegments(path).reduce((bounds, segment) => {
    const box = bezierBounds(segment);
    return {
      minX: Math.min(bounds.minX, box.minX),
      minY: Math.min(bounds.minY, box.minY),
      maxX: Math.max(bounds.maxX, box.maxX),
      maxY: Math.max(bounds.maxY, box.maxY),
    };
  }, start);
}
