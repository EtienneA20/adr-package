/**
 * Référence à une ancre d'une pièce du document : l'identifiant d'ancre n'est unique que dans
 * sa pièce. Sert à la sélection, à l'aimantation et aux commandes de l'éditeur.
 *
 * @example
 * ```ts
 * const corner: IAnchorRef = { partId: plate.id, anchorId: plate.contour.outer.anchors[0].id };
 * ```
 * @since 0.1.0
 */
export interface IAnchorRef {
  /** Identifiant de la pièce. */
  readonly partId: string;
  /** Identifiant de l'ancre dans le contour de la pièce. */
  readonly anchorId: string;
}

/**
 * Clé texte d'une référence d'ancre, pour un `Set` ou une `Map` (deux références égales
 * donnent la même clé).
 *
 * @param ref - Référence d'ancre.
 * @returns La clé.
 * @example
 * ```ts
 * const moved = new Set(refs.map(anchorRefKey));
 * moved.has(anchorRefKey({ partId: "p1", anchorId: "a3" }));
 * ```
 * @since 0.1.0
 */
export function anchorRefKey(ref: IAnchorRef): string {
  return JSON.stringify([ref.partId, ref.anchorId]);
}
