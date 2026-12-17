/** Longueur maximale d'un nom de calque en R12. */
const R12_MAX_LENGTH = 31;

/** Longueur maximale d'un nom de calque en R2000. */
const R2000_MAX_LENGTH = 255;

/**
 * Nom de calque accepté par tous les lecteurs DXF : sans accent, lettres et chiffres ASCII,
 * `$`, `-` et `_` (un autre caractère devient `_`), 31 caractères au plus en R12 (255 en
 * R2000) ; « 0 », le calque par défaut, s'il est vide. Les DXF antérieurs à 2007 ne sont pas
 * en Unicode : un nom accentué serait mal lu.
 *
 * @param name - Nom souhaité.
 * @param r12 - Limiter à la longueur de R12.
 * @returns Le nom nettoyé.
 * @internal
 */
export function dxfLayerName(name: string, r12: boolean): string {
  const cleaned = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .replace(/[^A-Za-z0-9$_-]/g, "_")
    .slice(0, r12 ? R12_MAX_LENGTH : R2000_MAX_LENGTH);
  return cleaned === "" ? "0" : cleaned;
}
