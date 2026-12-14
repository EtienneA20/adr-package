import type { IAnchor, IContour, IPath } from "../../path";
import { createIssue } from "../create-issue";
import { pathLabel } from "../path-label";
import type { IValidationIssue } from "../validation-issue";
import { EValidationIssueCode } from "../validation-issue-code";

/**
 * Vrai si toutes les coordonnées de l'ancre (position et poignées) sont finies.
 *
 * @param anchor - Ancre.
 * @returns `true` si l'ancre est finie.
 */
function isFiniteAnchor(anchor: IAnchor): boolean {
  return [anchor.position, anchor.handleIn, anchor.handleOut].every(
    (v) => Number.isFinite(v.x) && Number.isFinite(v.y),
  );
}

/**
 * Problèmes de forme d'un tracé : ouvert, trop peu d'ancres.
 *
 * @param path - Tracé.
 * @param index - Index du tracé dans le contour.
 * @returns Les problèmes du tracé.
 */
function pathShapeIssues(path: IPath, index: number): IValidationIssue[] {
  const issues: IValidationIssue[] = [];
  const first = path.anchors[0];
  const location = first && { anchorId: first.id, t: 0 };
  if (!path.closed) {
    issues.push(
      createIssue(EValidationIssueCode.OPEN_PATH, `${pathLabel(index)} n'est pas fermé.`, {
        location,
      }),
    );
  }
  const straight = path.anchors.every(
    ({ handleIn, handleOut }) =>
      handleIn.x === 0 && handleIn.y === 0 && handleOut.x === 0 && handleOut.y === 0,
  );
  if (path.anchors.length < 2 || (path.anchors.length < 3 && straight)) {
    issues.push(
      createIssue(
        EValidationIssueCode.TOO_FEW_ANCHORS,
        `${pathLabel(index)} n'a pas assez d'ancres pour délimiter une surface.`,
        { location },
      ),
    );
  }
  return issues;
}

/**
 * Problèmes de structure d'un contour, qui empêchent tout calcul géométrique fiable :
 * tracé ouvert, trop peu d'ancres, coordonnée non finie, identifiant en double.
 *
 * @param contour - Contour.
 * @returns Les problèmes, dans l'ordre des tracés.
 * @internal
 */
export function structureIssues(contour: IContour): IValidationIssue[] {
  const issues: IValidationIssue[] = [];
  const seen = new Set<string>();
  [contour.outer, ...contour.holes].forEach((path, index) => {
    issues.push(...pathShapeIssues(path, index));
    for (const anchor of path.anchors) {
      const location = { anchorId: anchor.id, t: 0 };
      if (!isFiniteAnchor(anchor)) {
        const message = `L'ancre « ${anchor.id} » a une coordonnée non finie.`;
        issues.push(createIssue(EValidationIssueCode.NON_FINITE_COORDINATE, message, { location }));
      }
      if (seen.has(anchor.id)) {
        const message = `L'identifiant « ${anchor.id} » est porté par plusieurs ancres.`;
        issues.push(createIssue(EValidationIssueCode.DUPLICATE_ANCHOR_ID, message, { location }));
      }
      seen.add(anchor.id);
    }
  });
  return issues;
}
