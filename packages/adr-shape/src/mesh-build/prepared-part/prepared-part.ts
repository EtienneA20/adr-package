import type { IPart } from "../../document";
import { validatePartVolume } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { pathBounds } from "../../measure";
import { EIssueSeverity, validateContour, type IValidationIssue } from "../../validate";
import type { PartVolume } from "../../volume";
import type { IMeshOptions } from "../mesh-options";
import { resolveMeshOptions, type IResolvedMeshOptions } from "../resolved-options";

/**
 * Pièce prête à mailler : volume retenu (le sien ou celui par défaut) et réglages complets.
 *
 * @internal
 */
export interface IPreparedPart {
  /** Volume à mailler. */
  readonly volume: PartVolume;
  /** Réglages complets. */
  readonly options: IResolvedMeshOptions;
}

/**
 * Problèmes bloquants d'une liste.
 *
 * @param issues - Problèmes.
 * @returns Les erreurs seules.
 */
function errorsOf(issues: readonly IValidationIssue[]): IValidationIssue[] {
  return issues.filter(({ severity }) => severity === EIssueSeverity.ERROR);
}

/**
 * Contrôle une pièce avant son maillage et complète les réglages. Le contour est validé à la
 * tolérance par défaut de la validation, plus fine que celle du maillage : un contour que
 * l'éditeur signale comme invalide n'est jamais maillé.
 *
 * @param part - Pièce.
 * @param options - Réglages reçus.
 * @returns Le volume retenu et les réglages complets.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un réglage est hors de son domaine,
 * `INVALID_PATH` si le contour a une erreur, `INVALID_VOLUME` si le volume en a une ; les
 * problèmes dans `details.issues`.
 * @internal
 */
export function preparePart(part: IPart, options: IMeshOptions): IPreparedPart {
  const bounds = pathBounds(part.contour.outer);
  const resolved = resolveMeshOptions(
    options,
    Math.hypot(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY),
  );
  const contourIssues = errorsOf(validateContour(part.contour));
  if (contourIssues.length > 0) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      `Le contour de la pièce « ${part.name} » est invalide : ${contourIssues.map(({ message }) => message).join(" ; ")}`,
      { issues: contourIssues },
    );
  }
  const volume = part.volume ?? resolved.defaultVolume;
  const volumeIssues = errorsOf(validatePartVolume({ ...part, volume }));
  if (volumeIssues.length > 0) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_VOLUME,
      `Le volume de la pièce « ${part.name} » est invalide : ${volumeIssues.map(({ message }) => message).join(" ; ")}`,
      { issues: volumeIssues },
    );
  }
  return { volume, options: resolved };
}
