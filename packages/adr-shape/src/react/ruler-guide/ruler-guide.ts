import type { EAxis } from "../../edit";

/**
 * Repère de l'éditeur, tiré d'une règle : une ligne qui traverse la vue, et sur laquelle les
 * gestes s'aimantent. Il appartient à la session, pas au document.
 *
 * @example
 * ```ts
 * const guide: IRulerGuide = { id: "g1", axis: EAxis.X, position: 40 }; // verticale x = 40
 * ```
 * @since 0.2.0
 */
export interface IRulerGuide {
  /** Identifiant. */
  readonly id: string;
  /** Coordonnée fixée : `X` pour une ligne verticale, `Y` pour une horizontale. */
  readonly axis: EAxis;
  /** Valeur de cette coordonnée (mm). */
  readonly position: number;
}
