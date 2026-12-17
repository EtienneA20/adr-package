/**
 * Page d'un gabarit imprimable.
 *
 * @example
 * ```ts
 * for (const page of exportPrintTemplate(document).pages) download(`${page.label}.svg`, page.svg);
 * ```
 * @since 0.1.0
 */
export interface IPrintPage {
  /** Rangée (0 en haut). */
  readonly row: number;
  /** Colonne (0 à gauche). */
  readonly column: number;
  /** Libellé : lettre de la rangée et numéro de la colonne (« A1 », « B2 »…). */
  readonly label: string;
  /** SVG de la page entière, `width` et `height` en mm. */
  readonly svg: string;
}
