import { itemAt, numberAt } from "../../assert";
import type { IPart } from "../../document";
import { contourLoops } from "../../mesh-field";
import { windingIndex } from "../../polygon";
import type { IVec2 } from "../../vector";
import { EVolumeKind, type IExtrusionVolume, type ILoftVolume } from "../../volume";
import { createHeightField } from "../height-field";
import { loftFrame, requireLoftSections, stationSpan } from "../loft-frame";
import { interpolateSection } from "../loft-sections";
import type { IMeshOptions } from "../mesh-options";
import { preparePart } from "../prepared-part";
import type { IResolvedMeshOptions } from "../resolved-options";

/** Cotes des deux faces en un point (mm). */
interface ISurfaceHeights {
  /** Cote de la face supérieure. */
  readonly top: number;
  /** Cote de la face inférieure. */
  readonly bottom: number;
}

/**
 * Cotes d'une plaque : champ de hauteurs (profils de bord compris) à l'intérieur du contour.
 *
 * @param part - Pièce.
 * @param volume - Extrusion.
 * @param options - Réglages.
 * @param point - Point du repère de la pièce.
 * @returns Les cotes, ou `undefined` hors de la matière.
 */
function extrusionHeights(
  part: IPart,
  volume: IExtrusionVolume,
  options: IResolvedMeshOptions,
  point: IVec2,
): ISurfaceHeights | undefined {
  if (windingIndex(contourLoops(part.contour, options.tolerance))(point) === 0) return undefined;
  const { top, bottom } = createHeightField(part, volume, options).sample(point.x, point.y);
  return { top, bottom };
}

/**
 * Cotes d'un loft : la section interpolée à la position du point le long de l'axe, coupée par
 * la verticale du point (après ajustement à la largeur du contour, comme le maillage).
 *
 * @param part - Pièce.
 * @param volume - Loft.
 * @param options - Réglages.
 * @param point - Point du repère de la pièce.
 * @returns Les cotes, ou `undefined` hors de la matière.
 * @throws {@link ShapeError} `INVALID_VOLUME` si une section est plate ou si le loft sort du
 * contour à cet endroit.
 */
function loftHeights(
  part: IPart,
  volume: ILoftVolume,
  options: IResolvedMeshOptions,
  point: IVec2,
): ISurfaceHeights | undefined {
  const sections = requireLoftSections(volume, options);
  const frame = loftFrame(volume);
  const [dx, dy] = [point.x - frame.origin.x, point.y - frame.origin.y];
  const position = (dx * frame.direction.x + dy * frame.direction.y) / frame.length;
  const first = numberAt(sections.positions, 0);
  const last = numberAt(sections.positions, sections.positions.length - 1);
  if (position < first || position > last) return undefined;
  const loops = contourLoops(part.contour, options.tolerance);
  const { centre, from, to } = stationSpan(loops, frame, position);
  const t = (point.x - centre.x) * frame.left.x + (point.y - centre.y) * frame.left.y;
  const u = (t - from) / (to - from);
  const section = interpolateSection(sections, position, volume.interpolation);
  const zs: number[] = [];
  section.forEach((a, index) => {
    const b = itemAt(section, (index + 1) % section.length);
    if (a.x === b.x || u < Math.min(a.x, b.x) || u > Math.max(a.x, b.x)) return;
    zs.push(a.y + ((b.y - a.y) * (u - a.x)) / (b.x - a.x));
  });
  if (zs.length === 0) return undefined;
  const offset = volume.offset ?? 0;
  return { top: Math.max(...zs) + offset, bottom: Math.min(...zs) + offset };
}

/**
 * Cotes des faces supérieure et inférieure d'une pièce en un point de son repère, telles que
 * les donne le maillage (profils de bord, épaisseur plancher et loft compris, à la tolérance
 * près). Une pièce sans volume reçoit `options.defaultVolume`.
 *
 * À utiliser pour poser un élément sur une pièce, afficher une cote d'épaisseur ou vérifier
 * une épaisseur minimale sans mailler.
 *
 * @param part - Pièce.
 * @param point - Point du repère de la pièce (mm).
 * @param options - Réglages du maillage.
 * @returns Les cotes (mm), ou `undefined` si le point est hors de la matière (hors du contour,
 * dans un trou, hors du loft).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un réglage est hors de son domaine,
 * `INVALID_PATH` si le contour a une erreur, `INVALID_VOLUME` si le volume en a une.
 * @example
 * ```ts
 * const plate = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
 *   volume: createExtrusion(4),
 * });
 * surfaceHeightsAt(plate, vec2(30, 20)); // { top: 2, bottom: -2 }
 * surfaceHeightsAt(plate, vec2(80, 20)); // undefined
 * ```
 * @since 0.1.0
 */
export function surfaceHeightsAt(
  part: IPart,
  point: IVec2,
  options: IMeshOptions = {},
): { readonly top: number; readonly bottom: number } | undefined {
  const { volume, options: resolved } = preparePart(part, options);
  return volume.kind === EVolumeKind.EXTRUSION
    ? extrusionHeights(part, volume, resolved, point)
    : loftHeights(part, volume, resolved, point);
}
