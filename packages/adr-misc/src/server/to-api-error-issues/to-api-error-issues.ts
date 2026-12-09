import type { ApiErrorIssue } from "../../contract";

/**
 * Problème de validation d'un schéma : forme commune à zod (`error.issues`) et à Standard
 * Schema (valibot, arktype…).
 *
 * @example
 * ```ts
 * const issue: ISchemaIssue = { message: "Le titre est obligatoire.", path: ["title"] };
 * ```
 * @since 0.6.0
 */
export interface ISchemaIssue {
  /** Message lisible, déjà traduit par le schéma. */
  readonly message: string;
  /** Chemin de la valeur fautive (`["items", 0, "title"]`), absent pour l'objet entier. */
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}

/**
 * Nom d'un segment de chemin (clé simple ou segment Standard Schema `{ key }`).
 *
 * @param segment - Segment de chemin.
 * @returns Le nom du segment.
 */
function segmentName(segment: PropertyKey | { readonly key: PropertyKey }): string {
  const key = typeof segment === "object" ? segment.key : segment;
  return typeof key === "symbol" ? (key.description ?? "") : String(key);
}

/**
 * Lit une propriété texte d'un objet de forme inconnue.
 *
 * @param source - Objet lu.
 * @param key - Propriété.
 * @returns La valeur si c'est une chaîne.
 */
function stringProperty(source: object, key: string): string | undefined {
  const value: unknown = Reflect.get(source, key);
  return typeof value === "string" ? value : undefined;
}

/**
 * Convertit les problèmes d'un schéma (zod, Standard Schema) en `errors[]` du format d'erreur
 * d'API : chemin joint par des points (`items.0.title`), message, et code s'il existe (code
 * métier posé dans `params.code`, sinon code du problème zod).
 *
 * À utiliser pour une erreur de validation construite à la main ; `validationError`,
 * `invalidQueryError` et `parseJsonBody` l'appellent déjà. Le front (`applyApiErrorToForm`
 * d'adr-react) pose ensuite chaque message sur le champ du même chemin. Même conversion que
 * `ValidationException` d'adr-nest.
 *
 * @param issues - Problèmes du schéma (`result.error.issues`).
 * @returns Les problèmes au format d'API.
 * @example
 * ```ts
 * toApiErrorIssues([{ message: "Trop long.", path: ["items", 0, "title"], code: "too_big" }]);
 * // [{ path: "items.0.title", message: "Trop long.", code: "too_big" }]
 * ```
 * @since 0.6.0
 */
export function toApiErrorIssues(issues: readonly ISchemaIssue[]): ApiErrorIssue[] {
  return issues.map((issue) => {
    const params: unknown = Reflect.get(issue, "params");
    const code =
      (typeof params === "object" && params !== null
        ? stringProperty(params, "code")
        : undefined) ?? stringProperty(issue, "code");
    return {
      path: (issue.path ?? []).map(segmentName).join("."),
      message: issue.message,
      ...(code === undefined ? {} : { code }),
    };
  });
}
