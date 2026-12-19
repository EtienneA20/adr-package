import { assertPositive } from "../../assert";
import type { IContour } from "../../path";
import { DEFAULT_FLATTEN_TOLERANCE, DEFAULT_MIN_SEGMENT_LENGTH } from "../../units";
import { geometryIssues } from "../geometry-issues";
import { locationIssues } from "../location-issues";
import { segmentIssues } from "../segment-issues";
import { structureIssues } from "../structure-issues";
import type { IValidateContourOptions, IValidationIssue } from "../validation-issue";
import { EValidationIssueCode } from "../validation-issue-code";

/** Problèmes de structure qui rendent les calculs géométriques impossibles ou absurdes. */
const BLOCKING: ReadonlySet<EValidationIssueCode> = new Set([
  EValidationIssueCode.NON_FINITE_COORDINATE,
  EValidationIssueCode.OPEN_PATH,
  EValidationIssueCode.TOO_FEW_ANCHORS,
]);

/**
 * Valide un contour et renvoie la liste de ses problèmes localisés, affichables dans
 * l'éditeur. Un contour invalide ne lève pas d'erreur : liste vide = contour valide.
 *
 * Contrôles, dans l'ordre : structure (tracé ouvert, trop peu d'ancres, coordonnée non finie,
 * identifiant en double), points nommés et plages de bord, segments (trop courts, origine
 * d'arc incohérente), puis géométrie (aire nulle, sens de parcours, intersections, trous hors
 * de l'extérieur ou imbriqués). Deux tracés (ou un tracé avec lui-même) donnent au plus
 * 100 intersections. Les contrôles géométriques sont sautés si la structure les
 * rend impossibles (coordonnée non finie, tracé ouvert, trop peu d'ancres).
 *
 * @param contour - Contour à valider.
 * @param options - Tolérance d'aplatissement, longueur minimale de segment, points nommés et
 *   plages de bord à vérifier.
 * @returns Les problèmes, erreurs et avertissements mêlés (voir `EIssueSeverity`).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la tolérance n'est pas strictement positive
 * (erreur de programmation, pas de géométrie).
 * @example
 * ```ts
 * const issues = validateContour(contour, { edgeRanges: part.edgeRanges });
 * const valid = issues.every((issue) => issue.severity !== EIssueSeverity.ERROR);
 * ```
 * @since 0.1.0
 */
export function validateContour(
  contour: IContour,
  options: IValidateContourOptions = {},
): readonly IValidationIssue[] {
  const tolerance = options.tolerance ?? DEFAULT_FLATTEN_TOLERANCE;
  assertPositive(tolerance, "tolerance");
  const structural = structureIssues(contour);
  const issues = [
    ...structural,
    ...locationIssues(contour, options.namedPoints ?? [], options.edgeRanges ?? []),
  ];
  if (structural.some((issue) => issue.code === EValidationIssueCode.NON_FINITE_COORDINATE))
    return issues;
  const minSegmentLength = options.minSegmentLength ?? DEFAULT_MIN_SEGMENT_LENGTH;
  for (const path of [contour.outer, ...contour.holes]) {
    for (const issue of segmentIssues(path, minSegmentLength, tolerance)) issues.push(issue);
  }
  if (structural.some((issue) => BLOCKING.has(issue.code))) return issues;
  return [...issues, ...geometryIssues(contour, tolerance)];
}
