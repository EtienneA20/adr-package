import { itemAt, numberAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { EIssueSeverity, EValidationIssueCode, type IValidationIssue } from "../../validate";
import type { IVec2 } from "../../vector";
import type { ILoftVolume } from "../../volume";
import { prepareLoftSections, type ILoftSections } from "../loft-sections";
import type { IResolvedMeshOptions } from "../resolved-options";

/**
 * Repère d'un loft : origine, direction de l'axe, normale à gauche, longueur.
 *
 * @internal
 */
export interface ILoftFrame {
  /** Début de l'axe. */
  readonly origin: IVec2;
  /** Direction unitaire de l'axe. */
  readonly direction: IVec2;
  /** Normale unitaire à gauche de l'axe (dans le plan de la pièce). */
  readonly left: IVec2;
  /** Longueur de l'axe (mm). */
  readonly length: number;
}

/**
 * Lève l'erreur d'un loft impossible à mailler.
 *
 * @param code - Code du problème.
 * @param message - Message.
 * @returns Ne rend jamais la main.
 * @throws {@link ShapeError} `INVALID_VOLUME`, le problème dans `details.issues`.
 */
function fail(code: EValidationIssueCode, message: string): never {
  const issue: IValidationIssue = { code, severity: EIssueSeverity.ERROR, message };
  throw new ShapeError(EShapeErrorCode.INVALID_VOLUME, message, { issues: [issue] });
}

/**
 * Abscisses (le long de `direction`, depuis `origin`) où une droite traverse les boucles du
 * contour. Chaque côté compte pour [a, b[ : un sommet traversé n'est compté qu'une fois.
 *
 * @param loops - Boucles du contour.
 * @param origin - Point de la droite.
 * @param direction - Direction unitaire.
 * @returns Les abscisses, croissantes.
 * @internal
 */
export function lineCrossings(
  loops: readonly (readonly IVec2[])[],
  origin: IVec2,
  direction: IVec2,
): number[] {
  const crossings: number[] = [];
  for (const loop of loops) {
    loop.forEach((a, index) => {
      const b = itemAt(loop, (index + 1) % loop.length);
      const [ex, ey] = [b.x - a.x, b.y - a.y];
      const denominator = direction.x * ey - direction.y * ex;
      if (denominator === 0) return;
      const [wx, wy] = [a.x - origin.x, a.y - origin.y];
      const lambda = (wx * direction.y - wy * direction.x) / denominator;
      if (lambda < 0 || lambda >= 1) return;
      crossings.push((wx * ey - wy * ex) / denominator);
    });
  }
  return crossings.sort((first, second) => first - second);
}

/**
 * Repère d'un loft.
 *
 * @param volume - Loft.
 * @returns Le repère.
 * @internal
 */
export function loftFrame(volume: ILoftVolume): ILoftFrame {
  const { from, to } = volume.axis;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const direction = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
  return { origin: from, direction, left: { x: -direction.y, y: direction.x }, length };
}

/**
 * Largeur du contour à une station : centre de la station sur l'axe et abscisses (le long de
 * la normale à gauche) des deux traversées du contour par la perpendiculaire.
 *
 * @param loops - Boucles du contour.
 * @param frame - Repère du loft.
 * @param position - Position de la station (de 0 à 1 le long de l'axe).
 * @returns Le centre et les deux abscisses, croissantes.
 * @throws {@link ShapeError} `INVALID_VOLUME` (`LOFT_OUTSIDE_CONTOUR`) si la perpendiculaire ne
 * traverse pas le contour exactement deux fois.
 * @internal
 */
export function stationSpan(
  loops: readonly (readonly IVec2[])[],
  frame: ILoftFrame,
  position: number,
): { centre: IVec2; from: number; to: number } {
  const centre = {
    x: frame.origin.x + frame.direction.x * frame.length * position,
    y: frame.origin.y + frame.direction.y * frame.length * position,
  };
  const crossings = lineCrossings(loops, centre, frame.left);
  if (crossings.length !== 2) {
    fail(
      EValidationIssueCode.LOFT_OUTSIDE_CONTOUR,
      `Le loft sort du contour : à ${(position * 100).toFixed(0)} % de l'axe, la perpendiculaire traverse le contour ${String(crossings.length)} fois au lieu de deux.`,
    );
  }
  return { centre, from: numberAt(crossings, 0), to: numberAt(crossings, 1) };
}

/**
 * Sections préparées d'un loft.
 *
 * @param volume - Loft.
 * @param options - Réglages.
 * @returns Les sections.
 * @throws {@link ShapeError} `INVALID_VOLUME` si une section est plate.
 * @internal
 */
export function requireLoftSections(
  volume: ILoftVolume,
  options: IResolvedMeshOptions,
): ILoftSections {
  const sections = prepareLoftSections(volume, options.sectionSamples, options.tolerance);
  if (typeof sections === "number") {
    fail(
      EValidationIssueCode.INVALID_VOLUME,
      `La section ${String(sections + 1)} du loft est plate (aire nulle).`,
    );
  }
  return sections;
}
