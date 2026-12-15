import { findPathOfAnchor } from "../../path";
import { EIssueSeverity, EValidationIssueCode } from "../../validate";
import { type Dimension, EDimensionKind, type PointRef } from "../dimension-model";
import type { IDocumentIssue } from "../document-issue";
import type { IPart } from "../part";

/**
 * Problème d'une cote, rattaché à la pièce visée.
 *
 * @param dimension - Cote.
 * @param partId - Pièce visée.
 * @param target - Description de la cible absente.
 * @returns Le problème.
 */
function issueOf(dimension: Dimension, partId: string, target: string): IDocumentIssue {
  return {
    code: EValidationIssueCode.UNKNOWN_DIMENSION_TARGET,
    severity: EIssueSeverity.ERROR,
    message: `La cote « ${dimension.id} » vise ${target}.`,
    partId,
    dimensionId: dimension.id,
  };
}

/**
 * Description de la cible absente d'un point de cote, ou `undefined` s'il existe.
 *
 * @param part - Pièce du point.
 * @param ref - Point de cote.
 * @returns La description, ou `undefined`.
 */
function missingPoint(part: IPart, ref: PointRef): string | undefined {
  if ("namedPoint" in ref) {
    return part.namedPoints.some((point) => point.name === ref.namedPoint)
      ? undefined
      : `le point nommé absent « ${ref.namedPoint} »`;
  }
  return findPathOfAnchor(part.contour, ref.location.anchorId)
    ? undefined
    : `l'ancre absente « ${ref.location.anchorId} »`;
}

/**
 * Cibles d'une cote : pièce et description de la cible absente dans cette pièce.
 *
 * @param dimension - Cote.
 * @returns Une fonction qui, pour chaque pièce visée, décrit la cible absente ou renvoie
 * `undefined`.
 */
function targetsOf(
  dimension: Dimension,
): readonly { readonly partId: string; readonly missing: (part: IPart) => string | undefined }[] {
  switch (dimension.kind) {
    case EDimensionKind.DISTANCE:
      return [dimension.from, dimension.to].map((ref) => ({
        partId: ref.partId,
        missing: (part: IPart) => missingPoint(part, ref),
      }));
    case EDimensionKind.EDGE_LENGTH:
      return [
        {
          partId: dimension.partId,
          missing: (part) =>
            part.edgeRanges.some((range) => range.name === dimension.edgeRange)
              ? undefined
              : `la plage de bord absente « ${dimension.edgeRange} »`,
        },
      ];
    case EDimensionKind.EXTENT:
      return [{ partId: dimension.partId, missing: () => undefined }];
    case EDimensionKind.RADIUS:
      return [{ partId: dimension.at.partId, missing: (part) => missingPoint(part, dimension.at) }];
  }
}

/**
 * Problèmes des cotes (`UNKNOWN_DIMENSION_TARGET`) : pièce, ancre, point nommé ou plage de
 * bord absents. Un document créé par `createDocument` a déjà ses pièces ; un document
 * construit à la main peut ne pas les avoir.
 *
 * @param dimensions - Cotes du document.
 * @param parts - Pièces du document.
 * @returns Les problèmes, dans l'ordre des cotes.
 * @internal
 */
export function dimensionIssues(
  dimensions: readonly Dimension[],
  parts: readonly IPart[],
): IDocumentIssue[] {
  const byId = new Map(parts.map((part) => [part.id, part]));
  return dimensions.flatMap((dimension) =>
    targetsOf(dimension).flatMap(({ partId, missing }) => {
      const part = byId.get(partId);
      const target = part ? missing(part) : `la pièce absente « ${partId} »`;
      return target === undefined ? [] : [issueOf(dimension, partId, target)];
    }),
  );
}
