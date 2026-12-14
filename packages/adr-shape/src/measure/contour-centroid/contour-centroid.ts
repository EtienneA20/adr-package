import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IContour } from "../../path";
import { EPSILON } from "../../units";
import { vec2, vec2Add, type IVec2 } from "../../vector";
import { pathMoments } from "../path-moments";

/**
 * Centroïde exact de la surface de matière d'un contour (trous déduits, quel que soit leur
 * sens de parcours) : centre de gravité d'une pièce d'épaisseur et de densité uniformes.
 *
 * Calcul exact par les moments de Green de chaque tracé, relatifs à la première ancre de
 * l'extérieur pour la stabilité numérique.
 *
 * @param contour - Contour.
 * @returns Le centroïde (mm).
 * @throws {@link ShapeError} `INVALID_PATH` si un tracé est ouvert ou si l'aire de matière
 * est nulle (à `EPSILON` près).
 * @example
 * ```ts
 * contourCentroid(createContour(createRectanglePath(vec2(0, 0), 4, 2))); // { x: 2, y: 1 }
 * ```
 * @since 0.1.0
 */
export function contourCentroid(contour: IContour): IVec2 {
  const origin = contour.outer.anchors[0]?.position ?? vec2(0, 0);
  let area = 0;
  let mx = 0;
  let my = 0;
  for (const [index, path] of [contour.outer, ...contour.holes].entries()) {
    const moments = pathMoments(path, origin);
    // Chaque tracé compte pour sa surface positive : ajoutée pour l'extérieur, retirée pour
    // un trou, indépendamment de son sens de parcours.
    const sign = Math.sign(moments.area) * (index === 0 ? 1 : -1);
    area += sign * moments.area;
    mx += sign * moments.mx;
    my += sign * moments.my;
  }
  if (Math.abs(area) < EPSILON) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      "Le centroïde n'est pas défini pour un contour d'aire nulle.",
    );
  }
  return vec2Add(origin, vec2(mx / area, my / area));
}
