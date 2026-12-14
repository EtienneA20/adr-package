import type { IPath, IPathLocation } from "../../path";

/**
 * Résultat d'une opération qui change les ancres d'un tracé (insertion, retrait) : le
 * nouveau tracé et de quoi y reporter les positions de l'ancien (points nommés, plages de
 * bord, sélection).
 *
 * @example
 * ```ts
 * const { path: next, remapLocation } = insertAnchor(path, hit.location);
 * const ranges = part.edgeRanges.map((range) => ({ ...range, start: remapLocation(range.start) ?? range.start }));
 * ```
 * @since 0.1.0
 */
export interface IEditResult {
  /** Nouveau tracé. */
  readonly path: IPath;
  /**
   * Reporte une position de l'ancien tracé sur le nouveau : renvoie la position équivalente,
   * ou `undefined` si elle a disparu (segment supprimé).
   */
  readonly remapLocation: (location: IPathLocation) => IPathLocation | undefined;
}
