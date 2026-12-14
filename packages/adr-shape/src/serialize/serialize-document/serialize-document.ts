import type { IShapeDocument } from "../../document";
import type { ISerializeOptions } from "../serialize-options";
import { stableStringify } from "../stable-stringify";

/**
 * Sérialise un document en JSON déterministe (voir {@link stableStringify}) : le format natif
 * d'enregistrement, relu et validé par `parseShapeDocument` (`/schema`). Deux documents égaux
 * donnent la même chaîne.
 *
 * @param document - Document.
 * @param options - Décimales (défaut 6, le nanomètre) et indentation (défaut 2).
 * @returns Le texte JSON.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si une métadonnée n'est pas une valeur JSON
 * ou si une option est hors limites.
 * @example
 * ```ts
 * await writeFile("plaque.adr-shape.json", serializeDocument(document));
 * ```
 * @since 0.1.0
 */
export function serializeDocument(
  document: IShapeDocument,
  options: ISerializeOptions = {},
): string {
  return stableStringify(document, options);
}
