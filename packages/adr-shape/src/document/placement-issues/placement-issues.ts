import { EShapeErrorCode, ShapeError } from "../../errors";
import { EIssueSeverity, EValidationIssueCode } from "../../validate";
import type { IDocumentIssue } from "../document-issue";
import type { IPart } from "../part";
import type { IAnchoredPlacement } from "../placement";
import { EPlacementKind } from "../placement-kind";

/**
 * Problème de placement d'une pièce.
 *
 * @param part - Pièce.
 * @param code - Code du problème.
 * @param message - Message.
 * @returns Le problème.
 */
function issueOf(part: IPart, code: EValidationIssueCode, message: string): IDocumentIssue {
  return { code, severity: EIssueSeverity.ERROR, message, partId: part.id };
}

/**
 * La chaîne des cibles d'une pièce ancrée revient-elle à elle-même ? La chaîne est suivie au
 * plus `parts.length` fois : au-delà, elle boucle forcément.
 *
 * @param part - Pièce ancrée.
 * @param byId - Pièces par identifiant.
 * @returns `true` si la pièce appartient à un cycle d'ancrages.
 */
function inCycle(part: IPart, byId: ReadonlyMap<string, IPart>): boolean {
  let current: IPart | undefined = part;
  for (let step = 0; step < byId.size; step++) {
    if (current?.placement.kind !== EPlacementKind.ANCHORED) return false;
    current = byId.get(current.placement.targetPartId);
    if (current === part) return true;
  }
  return false;
}

/**
 * Problèmes d'un placement ancré : cible absente, cycle, points nommés absents.
 *
 * @param part - Pièce.
 * @param placement - Son placement ancré.
 * @param byId - Pièces par identifiant.
 * @returns Les problèmes.
 */
function anchoredIssues(
  part: IPart,
  placement: IAnchoredPlacement,
  byId: ReadonlyMap<string, IPart>,
): IDocumentIssue[] {
  const target = byId.get(placement.targetPartId);
  if (!target) {
    return [
      issueOf(
        part,
        EValidationIssueCode.INVALID_PLACEMENT,
        `La pièce « ${part.name} » est ancrée sur une pièce absente (« ${placement.targetPartId} »).`,
      ),
    ];
  }
  if (inCycle(part, byId)) {
    return [
      issueOf(
        part,
        EValidationIssueCode.INVALID_PLACEMENT,
        `L'ancrage de la pièce « ${part.name} » forme un cycle.`,
      ),
    ];
  }
  const missing = [
    { owner: target, name: placement.targetPoint },
    { owner: part, name: placement.point },
  ].filter(({ owner, name }) => !owner.namedPoints.some((point) => point.name === name));
  return missing.map(({ owner, name }) =>
    issueOf(
      part,
      EValidationIssueCode.UNKNOWN_NAMED_POINT,
      `L'ancrage de la pièce « ${part.name} » utilise le point « ${name} », absent de la pièce « ${owner.name} ».`,
    ),
  );
}

/**
 * Problèmes de placement de toutes les pièces : cible absente ou cycle
 * (`INVALID_PLACEMENT`), point nommé absent (`UNKNOWN_NAMED_POINT`).
 *
 * @param parts - Pièces du document.
 * @returns Les problèmes, dans l'ordre des pièces.
 * @internal
 */
export function placementIssues(parts: readonly IPart[]): IDocumentIssue[] {
  const byId = new Map(parts.map((part) => [part.id, part]));
  return parts.flatMap((part) =>
    part.placement.kind === EPlacementKind.ANCHORED
      ? anchoredIssues(part, part.placement, byId)
      : [],
  );
}

/**
 * Lève une erreur au premier problème de placement.
 *
 * @param parts - Pièces du document.
 * @throws {@link ShapeError} `INVALID_PLACEMENT` (cible absente, cycle) ou
 * `NAMED_POINT_NOT_FOUND` (point nommé absent).
 * @internal
 */
export function assertPlacements(parts: readonly IPart[]): void {
  const [first] = placementIssues(parts);
  if (!first) return;
  const code =
    first.code === EValidationIssueCode.INVALID_PLACEMENT
      ? EShapeErrorCode.INVALID_PLACEMENT
      : EShapeErrorCode.NAMED_POINT_NOT_FOUND;
  throw new ShapeError(code, first.message, { partId: first.partId });
}
