import type { IContour, IPath } from "../../path";
import { vec2 } from "../../vector";
import { pathMoments } from "../path-moments";

/**
 * Aire signée **exacte** de la surface bordée par un tracé fermé : positive dans le sens
 * trigonométrique, négative dans le sens horaire (formule de Green intégrée exactement sur
 * chaque cubique, sans aplatissement).
 *
 * @param path - Tracé fermé.
 * @returns L'aire signée (mm²) ; 0 pour un tracé sans segment.
 * @throws {@link ShapeError} `INVALID_PATH` si le tracé est ouvert.
 * @example
 * ```ts
 * signedArea(createRectanglePath(vec2(0, 0), 30, 20)); // 600
 * ```
 * @since 0.1.0
 */
export function signedArea(path: IPath): number {
  return pathMoments(path, path.anchors[0]?.position ?? vec2(0, 0)).area;
}

/**
 * Aire de matière d'un contour : aire de l'extérieur moins celle des trous, quel que soit
 * leur sens de parcours.
 *
 * @param contour - Contour.
 * @returns L'aire (mm²).
 * @throws {@link ShapeError} `INVALID_PATH` si un tracé du contour est ouvert.
 * @example
 * ```ts
 * contourArea(createContour(plate, [hole])); // aire de la plaque percée
 * ```
 * @since 0.1.0
 */
export function contourArea(contour: IContour): number {
  return contour.holes.reduce(
    (area, hole) => area - Math.abs(signedArea(hole)),
    Math.abs(signedArea(contour.outer)),
  );
}
