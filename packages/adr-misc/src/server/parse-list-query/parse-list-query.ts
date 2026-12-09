import type { FieldDefinitions, IListQueryDefinition } from "../../contract";
import { type IListCriteria, type IListCriteriaOptions, toListCriteria } from "../../criteria";
import { invalidQueryError } from "../invalid-query-error";

/**
 * Entrée d'une requête de liste : paramètres d'URL (requête, URL ou `URLSearchParams`, un
 * paramètre par clé comme `toListQuerySearchParams`), ou corps déjà lu (objet, pour
 * `POST …/search`).
 *
 * @example
 * ```ts
 * const input: ListQueryInputSource = new URL(request.url).searchParams;
 * ```
 * @since 0.6.0
 */
export type ListQueryInputSource =
  Request | URL | URLSearchParams | Readonly<Record<string, unknown>>;

/**
 * Paramètres d'URL de l'entrée, ou `undefined` pour un corps.
 *
 * @param input - Entrée de la requête de liste.
 * @returns Les paramètres d'URL, un par clé (la dernière valeur d'une clé répétée).
 */
function searchParamsOf(input: ListQueryInputSource): Record<string, string> | undefined {
  if (input instanceof URLSearchParams) return Object.fromEntries(input);
  if (input instanceof URL) return Object.fromEntries(input.searchParams);
  if (input instanceof Request) return Object.fromEntries(new URL(input.url).searchParams);
  return undefined;
}

/**
 * Valide une requête de liste reçue par une route à l'API Fetch standard et la convertit en
 * critères neutres vis-à-vis de l'ORM (pour `toDrizzleWhere`, `applyCriteriaInMemory`…).
 *
 * À utiliser dans une route de liste enveloppée par `withApiHandler` : paramètres d'URL (requête,
 * URL ou `URLSearchParams`, validés par `definition.searchParamsSchema`, l'inverse exact de
 * `toListQuerySearchParams`) ou corps déjà lu (objet, validé par `definition.schema`). Rien de
 * ce qui vient du client ne devient une requête brute : champs en liste blanche, limites du
 * contrat, valeurs validées. Même comportement que le décorateur `ListQuery` d'adr-nest.
 *
 * @typeParam T - Définitions des champs du contrat.
 * @param definition - Contrat de liste (`defineListQuery`).
 * @param input - Requête, URL, paramètres d'URL ou corps.
 * @param options - Chemins de colonnes.
 * @returns Les critères de liste.
 * @throws {@link ApiRequestError} 400 `QUERY_LIMIT_EXCEEDED` si une limite du contrat est
 * dépassée, sinon 400 `INVALID_QUERY` si la requête est invalide (un problème par paramètre).
 * @throws {@link ListQueryConfigError} Si `options.columns` est invalide (erreur de configuration).
 * @example
 * ```ts
 * export const GET = withApiHandler(async (request: Request) => {
 *   const criteria = parseListQuery(todoListQuery, request, { columns: { projectName: "project.name" } });
 *   return Response.json(await listTodos(criteria));
 * });
 * ```
 * @since 0.6.0
 */
export function parseListQuery<T extends FieldDefinitions>(
  definition: IListQueryDefinition<T>,
  input: ListQueryInputSource,
  options: IListCriteriaOptions<T> = {},
): IListCriteria {
  const params = searchParamsOf(input);
  const result =
    params === undefined
      ? definition.schema.safeParse(input)
      : definition.searchParamsSchema.safeParse(params);
  if (!result.success) throw invalidQueryError(result.error.issues);
  return toListCriteria(definition, result.data, options);
}
