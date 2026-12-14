/**
 * Options de la sérialisation JSON déterministe (`serializeDocument`, `stableStringify`).
 *
 * @example
 * ```ts
 * serializeDocument(document, { decimals: 4, indent: 0 }); // une ligne, au dixième de µm
 * ```
 * @since 0.1.0
 */
export interface ISerializeOptions {
  /**
   * Décimales gardées pour chaque nombre (défaut 6 : le nanomètre, pour des valeurs en mm).
   * Entier de 0 à 15.
   */
  readonly decimals?: number;
  /** Espaces d'indentation par niveau (défaut 2 ; 0 écrit tout sur une ligne). Entier de 0 à 10. */
  readonly indent?: number;
}
