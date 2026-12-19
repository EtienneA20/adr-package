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
 * Cible d'une pièce ancrée.
 *
 * @param part - Pièce.
 * @param byId - Pièces par identifiant.
 * @returns La pièce cible, ou `undefined` pour une pièce libre ou une cible absente.
 */
function targetOf({ placement }: IPart, byId: ReadonlyMap<string, IPart>): IPart | undefined {
  return placement.kind === EPlacementKind.ANCHORED ? byId.get(placement.targetPartId) : undefined;
}

/**
 * Pièces qui appartiennent à un cycle d'ancrages (leur chaîne de cibles revient à elles-mêmes).
 *
 * Chaque pièce a une cible au plus : en suivant les chaînes sans jamais repasser par une pièce
 * déjà vue, le coût reste linéaire, même pour des milliers de pièces ancrées en file. Une chaîne
 * qui s'arrête sur l'une de ses propres pièces a trouvé un cycle, qui commence à cette pièce.
 *
 * @param byId - Pièces par identifiant.
 * @returns Les pièces des cycles.
 */
function cyclicParts(byId: ReadonlyMap<string, IPart>): ReadonlySet<IPart> {
  const cyclic = new Set<IPart>();
  const seen = new Set<IPart>();
  for (const start of byId.values()) {
    const chain: IPart[] = [];
    let current: IPart | undefined = start;
    while (current && !seen.has(current)) {
      seen.add(current);
      chain.push(current);
      current = targetOf(current, byId);
    }
    const first = current ? chain.indexOf(current) : -1;
    if (first >= 0) for (const part of chain.slice(first)) cyclic.add(part);
  }
  return cyclic;
}

/**
 * Problèmes d'un placement ancré : cible absente, cycle, points nommés absents.
 *
 * @param part - Pièce.
 * @param placement - Son placement ancré.
 * @param target - Pièce cible, si elle existe.
 * @param cyclic - Pièces des cycles d'ancrages.
 * @returns Les problèmes.
 */
function anchoredIssues(
  part: IPart,
  placement: IAnchoredPlacement,
  target: IPart | undefined,
  cyclic: ReadonlySet<IPart>,
): IDocumentIssue[] {
  if (!target) {
    return [
      issueOf(
        part,
        EValidationIssueCode.INVALID_PLACEMENT,
        `La pièce « ${part.name} » est ancrée sur une pièce absente (« ${placement.targetPartId} »).`,
      ),
    ];
  }
  if (cyclic.has(part)) {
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
  const cyclic = cyclicParts(byId);
  return parts.flatMap((part) =>
    part.placement.kind === EPlacementKind.ANCHORED
      ? anchoredIssues(part, part.placement, targetOf(part, byId), cyclic)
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
