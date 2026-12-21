import * as fc from "fast-check";

import { createArcPath, createCirclePath, createRectanglePath } from "../../create";
import { arcOriginDeviation, pathSegments, type IPath } from "../../path";
import { vec2 } from "../../vector";
import { sequentialIds } from "../path-arbitraries";

/**
 * Tracé qui porte des origines d'arc : cercle, rectangle aux coins arrondis ou arc ouvert,
 * de tailles et de positions quelconques.
 *
 * @returns Un générateur de tracés.
 * @internal
 */
export function arcPathArbitrary(): fc.Arbitrary<IPath> {
  const coordinate = fc.double({ min: -200, max: 200, noNaN: true });
  const size = fc.double({ min: 20, max: 200, noNaN: true });
  const circle = fc
    .tuple(coordinate, coordinate, fc.double({ min: 2, max: 100, noNaN: true }))
    .map(([x, y, r]) => createCirclePath(vec2(x, y), r, { createId: sequentialIds() }));
  const rectangle = fc
    .tuple(coordinate, coordinate, size, size, fc.double({ min: 0.1, max: 0.45, noNaN: true }))
    .map(([x, y, w, h, ratio]) =>
      createRectanglePath(vec2(x, y), w, h, {
        cornerRadius: ratio * Math.min(w, h),
        createId: sequentialIds(),
      }),
    );
  const arc = fc
    .tuple(
      coordinate,
      coordinate,
      size,
      fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
      fc.double({ min: 0.2, max: 5, noNaN: true }),
    )
    .map(([x, y, radius, startAngle, sweep]) =>
      createArcPath(
        { center: vec2(x, y), radius, startAngle, sweepAngle: sweep },
        { createId: sequentialIds() },
      ),
    );
  return fc.oneof(circle, rectangle, arc);
}

/**
 * Écart maximal entre les origines d'arc d'un tracé et leurs segments (D-012) ; `Infinity`
 * si une origine d'arc est portée par une ancre sans segment sortant.
 *
 * @param path - Tracé.
 * @returns L'écart maximal (mm), 0 sans origine d'arc.
 * @internal
 */
export function maxArcDeviation(path: IPath): number {
  const segments = pathSegments(path);
  return path.anchors.reduce((worst, anchor, index) => {
    if (!anchor.arc) return worst;
    const segment = segments[index];
    return segment ? Math.max(worst, arcOriginDeviation(segment, anchor.arc)) : Infinity;
  }, 0);
}
