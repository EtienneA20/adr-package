/**
 * Textes imprimés sur un gabarit (français par défaut). Les jetons entre accolades sont
 * remplacés : `{size}` (côté du carré, mm), `{label}` (« B2 »), `{index}` et `{count}` (rang de
 * la page et nombre de pages).
 *
 * @example
 * ```ts
 * const texts: Partial<IPrintTemplateTexts> = {
 *   calibration: "This square must measure {size} mm. Print at 100%.",
 * };
 * ```
 * @since 0.1.0
 */
export interface IPrintTemplateTexts {
  /** Consigne du carré de calibration (`{size}`). */
  readonly calibration: string;
  /** Libellé de chaque page (`{label}`, `{index}`, `{count}`). */
  readonly page: string;
  /** Consigne d'assemblage, imprimée quand le gabarit a plusieurs pages. */
  readonly assembly: string;
}
