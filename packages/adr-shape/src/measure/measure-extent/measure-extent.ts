import { EShapeErrorCode, ShapeError } from "../../errors";
import { pathSegments, type IPath } from "../../path";
import { vec2Dot, vec2Normalize, type IVec2 } from "../../vector";
import type { IExtent } from "../bounds";
import { cubicRange } from "../cubic-range";
import { nonEmptyAnchors } from "../non-empty-path";

/**
 * Étendue exacte d'un tracé le long d'une direction : largeur ou hauteur dans un repère
 * tourné (largeur d'une pièce posée en biais, encombrement dans une direction de découpe).
 *
 * La projection d'une cubique sur une direction est une cubique à une dimension dont les
 * valeurs de contrôle sont les projections des points de contrôle : ses extremums sont
 * calculés exactement.
 *
 * @param path - Tracé, avec au moins une ancre.
 * @param direction - Direction de mesure, non nulle (normalisée par la fonction).
 * @returns Les projections minimale et maximale et leur écart (mm).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la direction est nulle ; `INVALID_PATH` si
 * le tracé n'a aucune ancre.
 * @example
 * ```ts
 * const { size } = measureExtent(path, vec2(Math.cos(angle), Math.sin(angle)));
 * ```
 * @since 0.1.0
 */
export function measureExtent(path: IPath, direction: IVec2): IExtent {
  const unit = vec2Normalize(direction);
  if (unit.x === 0 && unit.y === 0) {
    throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, "La direction de mesure est nulle.", {
      direction: { ...direction },
    });
  }
  const [first] = nonEmptyAnchors(path);
  let min = vec2Dot(first.position, unit);
  let max = min;
  for (const { p0, p1, p2, p3 } of pathSegments(path)) {
    const [low, high] = cubicRange([
      vec2Dot(p0, unit),
      vec2Dot(p1, unit),
      vec2Dot(p2, unit),
      vec2Dot(p3, unit),
    ]);
    min = Math.min(min, low);
    max = Math.max(max, high);
  }
  return { min, max, size: max - min };
}
