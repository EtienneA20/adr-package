import type { IDimensionGeometry } from "../../dimension";
import { type IViewport, worldToScreen } from "../../react";
import type { IVec2 } from "../../vector";

/**
 * Géométrie d'une cote convertie en pixels de l'écran : l'axe y s'inverse, donc l'angle du
 * texte change de signe (il reste lisible, entre −90° et 90°).
 *
 * @param geometry - Géométrie dans le document.
 * @param viewport - Vue.
 * @returns La géométrie à l'écran ; `value` reste en mm.
 * @internal
 */
export function dimensionToScreen(
  geometry: IDimensionGeometry,
  viewport: IViewport,
): IDimensionGeometry {
  const point = (value: IVec2): IVec2 => worldToScreen(viewport, value);
  const flip = (vector: IVec2): IVec2 => ({ x: vector.x, y: -vector.y });
  return {
    value: geometry.value,
    extensionLines: geometry.extensionLines.map(([from, to]) => [point(from), point(to)]),
    line: [point(geometry.line[0]), point(geometry.line[1])],
    arrows: geometry.arrows.map(({ tip, direction }) => ({
      tip: point(tip),
      direction: flip(direction),
    })),
    ...(geometry.center ? { center: point(geometry.center) } : {}),
    textPosition: point(geometry.textPosition),
    textAngle: -geometry.textAngle,
  };
}
