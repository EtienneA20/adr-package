/** Paramètre `filename*` encodé selon la RFC 5987 : jeu de caractères, langue, valeur. */
const EXTENDED_VALUE = /^([\w!#$%&+^`{}~-]+)'[^']*'(.*)$/;

/**
 * Paramètre `filename*` encodé selon la RFC 5987 (`UTF-8''nom%20du%20fichier.csv`).
 *
 * @param value - Valeur du paramètre.
 * @returns Le nom décodé, ou `undefined` si l'encodage est illisible ou n'est pas UTF-8.
 */
function decodeExtended(value: string): string | undefined {
  const match = EXTENDED_VALUE.exec(value);
  const charset = match?.[1] ?? "";
  const encoded = match?.[2];
  if (!encoded || !/^utf-8$/i.test(charset)) return undefined;
  try {
    return decodeURIComponent(encoded);
  } catch {
    return undefined;
  }
}

/** Paramètres `filename*` et `filename` : texte entre guillemets (échappements) ou jeton nu. */
const PARAMETERS = {
  "filename*": /(?:^|;)\s*filename\*\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;]*))/i,
  filename: /(?:^|;)\s*filename\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;]*))/i,
} as const;

/**
 * Valeur d'un paramètre de l'en-tête.
 *
 * @param header - En-tête complet.
 * @param name - Paramètre lu.
 * @returns La valeur, ou `undefined` si le paramètre est absent.
 */
function parameter(header: string, name: keyof typeof PARAMETERS): string | undefined {
  const match = PARAMETERS[name].exec(header);
  if (!match) return undefined;
  return match[1] === undefined ? match[2]?.trim() : match[1].replace(/\\(.)/g, "$1");
}

/**
 * Nom de fichier de l'en-tête HTTP `Content-Disposition` d'un téléchargement : `filename*`
 * (UTF-8, RFC 6266 et 5987, accents compris) en priorité, sinon `filename`. Les chemins éventuels
 * sont retirés (`../../x.csv` donne `x.csv`).
 *
 * À utiliser côté front pour enregistrer un export sous le nom choisi par le serveur (adr-nest
 * envoie les deux paramètres). Fonctionne aussi dans Node.
 *
 * @param header - Valeur de l'en-tête `Content-Disposition`.
 * @returns Le nom de fichier, ou `undefined` s'il est absent ou vide.
 * @example
 * ```ts
 * getContentDispositionFileName(`attachment; filename="livres.csv"; filename*=UTF-8''livres%20%C3%A9t%C3%A9.csv`);
 * // "livres été.csv"
 * ```
 * @since 0.5.0
 */
export function getContentDispositionFileName(
  header: string | null | undefined,
): string | undefined {
  if (!header) return undefined;
  const extended = parameter(header, "filename*");
  const name =
    (extended === undefined ? undefined : decodeExtended(extended)) ??
    parameter(header, "filename");
  const base = name?.split(/[\\/]/).pop()?.trim();
  return base === "" ? undefined : base;
}
