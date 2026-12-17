/**
 * Indique si deux unités UTF-16 forment une paire de substitution (un caractère hors du plan
 * multilingue de base, 4 octets en UTF-8). Une demi-paire isolée compte 3 octets, comme le
 * caractère de remplacement U+FFFD que produit l'encodeur.
 *
 * @param high - Première unité.
 * @param low - Unité suivante (`NaN` en fin de texte).
 * @returns `true` pour une paire valide.
 */
function isSurrogatePair(high: number, low: number): boolean {
  return high >= 0xd8_00 && high <= 0xdb_ff && low >= 0xdc_00 && low <= 0xdf_ff;
}

/**
 * Taille d'un texte en UTF-8, sans l'encoder : sert à refuser un fichier trop gros avant de
 * le lire, sans dépendre de `TextEncoder`.
 *
 * @param text - Texte.
 * @returns Le nombre d'octets.
 * @internal
 */
export function utf8Length(text: string): number {
  // Par unités UTF-16 plutôt que `for…of` : l'itérateur de chaîne crée une chaîne par
  // caractère, soit des centaines de milliers d'allocations pour un DXF de quelques centaines
  // de kilo-octets.
  let bytes = 0;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (isSurrogatePair(code, text.charCodeAt(index + 1))) {
      bytes += 4;
      index += 1;
    } else bytes += 3;
  }
  return bytes;
}
