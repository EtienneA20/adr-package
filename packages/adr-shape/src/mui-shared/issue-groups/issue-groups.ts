import { useMemo } from "react";

import { type IDocumentIssue, type IShapeDocument, validateDocument } from "../../document";

/**
 * Problème affiché : un message d'une pièce, et le nombre d'endroits où il se pose.
 *
 * @internal
 */
export interface IIssueGroup {
  /** Premier problème du groupe. */
  readonly issue: IDocumentIssue;
  /** Nombre de problèmes. */
  readonly count: number;
}

/** Résultat par document, immuable : l'onglet et le panneau ne valident qu'une fois. */
const CACHE = new WeakMap<IShapeDocument, readonly IIssueGroup[]>();

/**
 * Regroupe les problèmes de même pièce, gravité et message : un contour qui se croise deux fois
 * forme une ligne, pas deux (le canevas marque chaque endroit).
 *
 * @param document - Document.
 * @returns Les groupes, dans l'ordre du premier problème de chacun.
 */
function groupIssues(document: IShapeDocument): readonly IIssueGroup[] {
  const known = CACHE.get(document);
  if (known) return known;
  const groups = new Map<string, IIssueGroup>();
  for (const issue of validateDocument(document)) {
    const key = JSON.stringify([issue.partId, issue.severity, issue.message]);
    const group = groups.get(key);
    groups.set(key, { issue: group?.issue ?? issue, count: (group?.count ?? 0) + 1 });
  }
  const result = [...groups.values()];
  CACHE.set(document, result);
  return result;
}

/**
 * Problèmes d'un document, regroupés pour l'affichage.
 *
 * @param document - Document.
 * @returns Les groupes.
 * @internal
 */
export function useIssueGroups(document: IShapeDocument): readonly IIssueGroup[] {
  return useMemo(() => groupIssues(document), [document]);
}
