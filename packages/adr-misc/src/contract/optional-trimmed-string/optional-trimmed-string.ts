import { z } from "zod";

/**
 * Options de {@link optionalTrimmedString}.
 *
 * @example
 * ```ts
 * const options: IOptionalTrimmedStringOptions = { max: 500, maxMessage: "500 caractères au plus." };
 * ```
 * @since 0.6.0
 */
export interface IOptionalTrimmedStringOptions {
  /** Longueur maximale, comptée après suppression des espaces de début et de fin. */
  readonly max?: number | undefined;
  /** Message si le texte dépasse `max`. Par défaut : « N caractères au plus. », N valant `max`. */
  readonly maxMessage?: string | undefined;
}

/**
 * Schéma d'un texte facultatif saisi dans un formulaire : espaces de début et de fin retirés,
 * longueur maximale vérifiée, et texte vide (ou fait d'espaces), `null` ou absent converti en
 * `null`.
 *
 * À utiliser pour un champ libre non obligatoire (description, commentaire) partagé entre le
 * formulaire et l'API : un champ vidé par l'utilisateur est enregistré `null`, jamais `""`, et
 * `null` reste présent en JSON (contrairement à `undefined`), ce qui efface bien la valeur lors
 * d'une modification partielle (`PATCH`).
 *
 * @param options - Longueur maximale et son message.
 * @returns Le schéma : entrée `string | null | undefined`, sortie `string | null`.
 * @example
 * ```ts
 * const bookSchema = z.object({
 *   title: z.string().trim().min(1),
 *   summary: optionalTrimmedString({ max: 2000 }),
 * });
 * bookSchema.parse({ title: "Dune", summary: "   " }).summary; // null
 * ```
 * @since 0.6.0
 */
export function optionalTrimmedString(
  options: IOptionalTrimmedStringOptions = {},
): z.ZodType<string | null, string | null | undefined> {
  const { max, maxMessage } = options;
  const text = z.string().trim();
  const bounded =
    max === undefined ? text : text.max(max, maxMessage ?? `${String(max)} caractères au plus.`);
  return bounded
    .nullish()
    .transform((value) => (value === undefined || value === null || value === "" ? null : value));
}
