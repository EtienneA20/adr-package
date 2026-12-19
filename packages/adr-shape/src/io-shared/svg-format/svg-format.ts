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
 * Caractères interdits dans un document XML 1.0, même sous forme de référence (§ 2.2) :
 * contrôles sauf tabulation et fins de ligne, U+FFFE et U+FFFF, demi-paires isolées.
 */
const FORBIDDEN = /[^\P{Cc}\t\n\r\u007F-\u009F]|[\uFFFE\uFFFF]|\p{Surrogate}/gu;

/**
 * Échappe une valeur d'attribut XML écrite entre guillemets doubles. Un caractère interdit en XML
 * (venu d'un nom de pièce importé, par exemple) est remplacé par U+FFFD : le fichier resterait
 * sinon illisible par les logiciels de découpe et les navigateurs. Les tabulations et fins de
 * ligne deviennent des références, qu'un lecteur XML ne remplace pas par des espaces.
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
    .replaceAll('"', "&quot;")
    .replace(/[\t\n\r]/g, (char) => `&#${String(char.charCodeAt(0))};`)
    .replace(FORBIDDEN, "\uFFFD");
}
