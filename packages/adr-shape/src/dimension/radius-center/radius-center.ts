import { itemAt } from "../../assert";
import { resolveLocation } from "../../path";
import { type IVec2, vec2Add, vec2Scale } from "../../vector";
import type { IPointRefSample } from "../point-ref-sample";

/**
 * Rayon et centre en un point de contour, dans le repère de sa pièce.
 *
 * @internal
 */
export interface IRadiusCenter {
  /** Rayon (mm) ; `Infinity` sur une portion droite. */
  readonly radius: number;
  /** Centre (absent sur une portion droite). */
  readonly center?: IVec2;
}

/**
 * Rayon en un point : celui de l'origine d'arc du segment s'il en a une (valeur exacte voulue
 * par l'utilisateur, alors que la cubique n'approche le cercle qu'à 10⁻⁴ près), sinon le rayon
 * de courbure 1 / |κ|, centre du cercle osculateur à `point + normal / κ`.
 *
 * @param resolved - Point de cote résolu.
 * @returns Le rayon et le centre.
 * @internal
 */
export function radiusCenter(resolved: IPointRefSample): IRadiusCenter {
  const { index } = resolveLocation(resolved.path, resolved.location);
  const { arc } = itemAt(resolved.path.anchors, index);
  if (arc) return { radius: arc.radius, center: arc.center };
  const { point, normal, curvature } = resolved.sample;
  if (curvature === 0) return { radius: Infinity };
  return {
    radius: 1 / Math.abs(curvature),
    center: vec2Add(point, vec2Scale(normal, 1 / curvature)),
  };
}
