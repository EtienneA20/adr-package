import { EShapeErrorCode, ShapeError } from "../../errors";

/** Les cinq entités prédéfinies de XML, seules reconnues : aucune DTD n'est lue. */
const PREDEFINED: ReadonlyMap<string, string> = new Map([
  ["lt", "<"],
  ["gt", ">"],
  ["amp", "&"],
  ["quot", '"'],
  ["apos", "'"],
]);

/**
 * Décode une référence de caractère numérique (`#65`, `#x41`).
 *
 * @param reference - Référence, sans `&` ni `;`.
 * @returns Le caractère, ou `undefined` si le code n'est pas un point de code valide.
 */
function numericReference(reference: string): string | undefined {
  const hex = reference.startsWith("#x");
  const digits = reference.slice(hex ? 2 : 1);
  const valid = hex ? /^[0-9a-fA-F]{1,6}$/.test(digits) : /^\d{1,7}$/.test(digits);
  const code = Number.parseInt(digits, hex ? 16 : 10);
  return valid && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : undefined;
}

/**
 * Décode les références d'entités d'un texte XML. Seules les entités prédéfinies et les
 * références numériques sont acceptées : une entité déclarée dans une DTD n'est jamais
 * développée (ce qui écarte les attaques par expansion, « billion laughs », et les entités
 * externes).
 *
 * @param text - Texte brut.
 * @returns Le texte décodé.
 * @throws {@link ShapeError} `INVALID_SVG` pour une référence inconnue ou invalide.
 * @internal
 */
export function decodeEntities(text: string): string {
  if (!text.includes("&")) return text;
  return text.replace(/&([^;&\s]*);/g, (match, reference: string) => {
    const decoded = reference.startsWith("#")
      ? numericReference(reference)
      : PREDEFINED.get(reference);
    if (decoded === undefined) {
      throw new ShapeError(
        EShapeErrorCode.INVALID_SVG,
        `Référence d'entité inconnue ou invalide : ${match}.`,
        { reference: match },
      );
    }
    return decoded;
  });
}
