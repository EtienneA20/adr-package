import { bezierLength } from "../../measure";
import { arcOriginDeviation, pathSegments, type IPath } from "../../path";
import { createIssue } from "../create-issue";
import type { IValidationIssue } from "../validation-issue";
import { EValidationIssueCode } from "../validation-issue-code";

/**
 * Avertissements par segment d'un tracé : segment plus court que `minSegmentLength`, origine
 * d'arc qui ne correspond plus au segment (écart supérieur à `tolerance`) ou portée par une
 * ancre sans segment sortant.
 *
 * @param path - Tracé aux coordonnées finies.
 * @param minSegmentLength - Longueur minimale (mm).
 * @param tolerance - Écart admis entre l'arc et le segment (mm).
 * @returns Les avertissements, dans l'ordre des ancres.
 * @internal
 */
export function segmentIssues(
  path: IPath,
  minSegmentLength: number,
  tolerance: number,
): IValidationIssue[] {
  const segments = pathSegments(path);
  return path.anchors.flatMap((anchor, index) => {
    const segment = segments[index];
    const location = { anchorId: anchor.id, t: 0 };
    const issues: IValidationIssue[] = [];
    if (segment && bezierLength(segment) < minSegmentLength) {
      const message = `Le segment qui part de l'ancre « ${anchor.id} » est trop court.`;
      issues.push(createIssue(EValidationIssueCode.SHORT_SEGMENT, message, { location }));
    }
    if (anchor.arc && (!segment || arcOriginDeviation(segment, anchor.arc) > tolerance)) {
      const message = `L'origine d'arc de l'ancre « ${anchor.id} » ne correspond pas au segment.`;
      issues.push(createIssue(EValidationIssueCode.ARC_ORIGIN_MISMATCH, message, { location }));
    }
    return issues;
  });
}
