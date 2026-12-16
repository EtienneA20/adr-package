/**
 * Écrit un nombre d'un attribut SVG : arrondi à `decimals` décimales, sans zéros inutiles ni
 * zéro négatif (`1.500` → `1.5`, `-0.0001` → `0`).
 *
 * @param value - Nombre fini.
 * @param decimals - Décimales gardées.
 * @returns Le texte.
 * @internal
 */
export function formatSvgNumber(value: number, decimals: number): string {
  return String(Number(value.toFixed(decimals)) + 0);
}

/**
 * Échappe une valeur d'attribut XML écrite entre guillemets doubles.
 *
 * @param value - Valeur brute.
 * @returns La valeur échappée.
 * @internal
 */
export function escapeXmlAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
