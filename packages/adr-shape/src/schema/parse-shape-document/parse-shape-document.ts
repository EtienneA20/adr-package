import type { IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { shapeDocumentSchema } from "../document-schema";
import { frenchError } from "../french-error";
import { migrateDocument } from "../migration";

/**
 * Résultat de `safeParseShapeDocument` : le document, ou l'erreur qu'aurait levée
 * `parseShapeDocument`.
 *
 * @example
 * ```ts
 * const result: ParseShapeDocumentResult = safeParseShapeDocument(raw);
 * if (!result.success) console.error(result.error.code);
 * ```
 * @since 0.1.0
 */
export type ParseShapeDocumentResult =
  | { readonly success: true; readonly document: IShapeDocument }
  | { readonly success: false; readonly error: ShapeError };

/**
 * Lit un document brut (JSON relu d'un fichier, d'un stockage ou du réseau) : migration à la
 * version courante, puis validation de la structure par `shapeDocumentSchema`, messages en
 * français.
 *
 * @param input - Document brut.
 * @returns Le document, typé et cohérent (identifiants, repères, ancrages).
 * @throws {@link ShapeError} `INVALID_DOCUMENT` si l'entrée n'est pas un document valide
 * (`details.issues` : problèmes Zod, avec leur chemin) ; `UNSUPPORTED_SCHEMA_VERSION` si sa
 * version n'est pas prise en charge.
 * @example
 * ```ts
 * const document = parseShapeDocument(JSON.parse(await file.text()));
 * ```
 * @since 0.1.0
 */
export function parseShapeDocument(input: unknown): IShapeDocument {
  const result = shapeDocumentSchema.safeParse(migrateDocument(input), { error: frenchError });
  if (!result.success) {
    const { issues } = result.error;
    const summary = issues
      .slice(0, 3)
      .map(({ path, message }) => `${path.join(".")} : ${message}`)
      .join(" ; ");
    throw new ShapeError(EShapeErrorCode.INVALID_DOCUMENT, `Document invalide : ${summary}.`, {
      issues,
    });
  }
  return result.data;
}

/**
 * Comme `parseShapeDocument`, sans lever d'erreur : pour afficher le problème à
 * l'utilisateur sans `try`.
 *
 * @param input - Document brut.
 * @returns Le document, ou l'erreur `INVALID_DOCUMENT` ou `UNSUPPORTED_SCHEMA_VERSION`.
 * @example
 * ```ts
 * const result = safeParseShapeDocument(JSON.parse(text));
 * if (result.success) load(result.document);
 * else showError(result.error.message);
 * ```
 * @since 0.1.0
 */
export function safeParseShapeDocument(input: unknown): ParseShapeDocumentResult {
  try {
    return { success: true, document: parseShapeDocument(input) };
  } catch (error) {
    return { success: false, error: error as ShapeError };
  }
}
