import { assertPositive } from "../../assert";
import type { IPart } from "../../document";
import type { ILineSegment } from "../../transform";
import type { IVec2 } from "../../vector";
import type { IMeshOptions } from "../mesh-options";
import { meshPart } from "../mesh-part";
import { sliceMesh } from "../slice-mesh";

/**
 * Coupe d'une pièce par un plan vertical.
 *
 * @example
 * ```ts
 * const { polygons }: IPartSection = sectionPart(plate, { from: vec2(0, 20), to: vec2(60, 20) });
 * ```
 * @since 0.1.0
 */
export interface IPartSection {
  /**
   * Polygones fermés, dans le sens trigonométrique : x = abscisse le long de la droite depuis
   * `from` (mm), y = cote z (mm). Plusieurs polygones si la droite traverse un trou ou sort de
   * la pièce puis y rentre.
   */
  readonly polygons: readonly (readonly IVec2[])[];
}

/**
 * Coupe une pièce par le plan vertical qui contient une droite de son repère : le maillage de
 * la pièce est tranché, la coupe a donc sa précision (`options.tolerance`). La droite est
 * prolongée au-delà de ses extrémités ; seule sa direction et son origine comptent.
 *
 * À utiliser pour afficher le profil d'une pièce en coupe (épaisseur, bords profilés, loft).
 *
 * @param part - Pièce.
 * @param line - Droite de coupe, dans le repère de la pièce (mm), de longueur non nulle.
 * @param options - Réglages du maillage.
 * @returns La coupe ; sans polygone si la droite ne traverse pas la pièce.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la droite est de longueur nulle ou si un
 * réglage est hors de son domaine, `INVALID_PATH` si le contour a une erreur,
 * `INVALID_VOLUME` si le volume en a une.
 * @example
 * ```ts
 * const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
 *   volume: createExtrusion(4),
 * });
 * sectionPart(plate, { from: vec2(-10, 20), to: vec2(70, 20) }).polygons;
 * // [[{ x: 10, y: -2 }, { x: 70, y: -2 }, { x: 70, y: 2 }, …]] (à l'ordre des points près)
 * ```
 * @since 0.1.0
 */
export function sectionPart(
  part: IPart,
  line: ILineSegment,
  options: IMeshOptions = {},
): IPartSection {
  const length = Math.hypot(line.to.x - line.from.x, line.to.y - line.from.y);
  assertPositive(length, "line");
  const direction = {
    x: (line.to.x - line.from.x) / length,
    y: (line.to.y - line.from.y) / length,
  };
  return { polygons: sliceMesh(meshPart(part, options), { origin: line.from, direction }) };
}
