/**
 * Taille d'un texte en UTF-8, sans l'encoder : sert à refuser un fichier trop gros avant de
 * le lire, sans dépendre de `TextEncoder`.
 *
 * @param text - Texte.
 * @returns Le nombre d'octets.
 * @internal
 */
export function utf8Length(text: string): number {
  let bytes = 0;
  for (const char of text) {
    const code = Number(char.codePointAt(0));
    bytes += 1 + Number(code >= 0x80) + Number(code >= 0x800) + Number(code >= 0x10000);
  }
  return bytes;
}
