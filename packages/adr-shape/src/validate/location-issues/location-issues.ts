import { findPathOfAnchor, type IContour, type IEdgeRange, type INamedPoint } from "../../path";
import { createIssue } from "../create-issue";
import type { IValidationIssue } from "../validation-issue";
import { EValidationIssueCode } from "../validation-issue-code";

/**
 * Points nommés et plages de bord qui désignent une ancre absente du contour, ou plages dont
 * les extrémités sont sur deux tracés différents.
 *
 * @param contour - Contour.
 * @param namedPoints - Points nommés.
 * @param edgeRanges - Plages de bord.
 * @returns Un problème par point ou plage invalide.
 * @internal
 */
export function locationIssues(
  contour: IContour,
  namedPoints: readonly INamedPoint[],
  edgeRanges: readonly IEdgeRange[],
): IValidationIssue[] {
  const issues: IValidationIssue[] = [];
  for (const { name, location } of namedPoints) {
    if (!findPathOfAnchor(contour, location.anchorId)) {
      const message = `Le point « ${name} » désigne l'ancre absente « ${location.anchorId} ».`;
      issues.push(createIssue(EValidationIssueCode.UNKNOWN_LOCATION, message));
    }
  }
  for (const { name, start, end } of edgeRanges) {
    const startPath = findPathOfAnchor(contour, start.anchorId);
    const endPath = findPathOfAnchor(contour, end.anchorId);
    if (!startPath || !endPath || startPath !== endPath) {
      const message = `La plage « ${name} » désigne une ancre absente ou s'étend sur deux tracés.`;
      issues.push(createIssue(EValidationIssueCode.UNKNOWN_LOCATION, message));
    }
  }
  return issues;
}
