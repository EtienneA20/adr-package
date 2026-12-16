import { validateContour } from "../../validate";
import { appearanceIssues } from "../appearance-issues";
import { dimensionIssues } from "../dimension-issues";
import type { IDocumentIssue, IValidateDocumentOptions } from "../document-issue";
import { placementIssues } from "../placement-issues";
import type { IShapeDocument } from "../shape-document";
import { validatePartVolume } from "../volume-issues";

/**
 * Valide un document sans lever d'erreur : problèmes de chaque contour (`validateContour`,
 * avec les points nommés et plages de bord de la pièce) et de son volume
 * (`validatePartVolume`), avertissements de son apparence (`UNKNOWN_MATERIAL`,
 * `UNKNOWN_EDGE_RANGE` d'un motif, `INVALID_PATTERN`), puis problèmes de placement
 * (`INVALID_PLACEMENT`, `UNKNOWN_NAMED_POINT`), enfin problèmes des cotes
 * (`UNKNOWN_DIMENSION_TARGET`, avec `dimensionId`). Chaque problème porte l'identifiant de sa
 * pièce.
 *
 * @param document - Document.
 * @param options - Tolérance de détection et longueur minimale de segment.
 * @returns Les problèmes, pièce par pièce ; une liste vide pour un document valide.
 * @example
 * ```ts
 * const blocking = validateDocument(document).some((issue) => issue.severity === "error");
 * ```
 * @since 0.1.0
 */
export function validateDocument(
  document: IShapeDocument,
  options: IValidateDocumentOptions = {},
): readonly IDocumentIssue[] {
  const contourIssues = document.parts.flatMap((part) =>
    validateContour(part.contour, {
      ...options,
      namedPoints: part.namedPoints,
      edgeRanges: part.edgeRanges,
    }).map((issue) => ({ ...issue, partId: part.id })),
  );
  const volumeIssues = document.parts.flatMap((part) =>
    validatePartVolume(part).map((issue) => ({ ...issue, partId: part.id })),
  );
  const materialIssues = document.parts.flatMap((part) =>
    appearanceIssues(part, document.materials).map((issue) => ({ ...issue, partId: part.id })),
  );
  return [
    ...contourIssues,
    ...volumeIssues,
    ...materialIssues,
    ...placementIssues(document.parts),
    ...dimensionIssues(document.dimensions, document.parts),
  ];
}
