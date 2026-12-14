import type { IDocumentIssue, IShapeDocument } from "../../document";
import { findPathOfAnchor, samplePath } from "../../path";
import { applyToPoint, type IMatrix2D } from "../../transform";
import type { IVec2 } from "../../vector";

/**
 * Position d'un problème dans le document : son point s'il en a un, sinon sa position sur le
 * tracé ; un problème sans localisation (ou sur une pièce disparue) n'est pas dessiné.
 *
 * @param document - Document.
 * @param matrices - Placements résolus des pièces.
 * @param issue - Problème.
 * @returns La position (mm), ou `undefined`.
 * @internal
 */
export function issuePosition(
  document: IShapeDocument,
  matrices: ReadonlyMap<string, IMatrix2D>,
  issue: IDocumentIssue,
): IVec2 | undefined {
  const part = document.parts.find(({ id }) => id === issue.partId);
  const matrix = matrices.get(issue.partId);
  if (!part || !matrix) return undefined;
  if (issue.point) return applyToPoint(matrix, issue.point);
  const { location } = issue;
  if (!location) return undefined;
  const path = findPathOfAnchor(part.contour, location.anchorId);
  return path ? applyToPoint(matrix, samplePath(path, location).point) : undefined;
}
