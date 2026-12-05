import type {
  FieldDefinitions,
  IListQuery,
  IListQueryDefinition,
} from "@etiennea20/adr-misc/contract";
import { stripSearchParams } from "@tanstack/react-router";

/**
 * Options de recherche d'une route de liste renvoyées par {@link listSearchOptions}.
 *
 * @typeParam T - Définitions des champs du contrat.
 * @example
 * ```ts
 * const options: IListSearchOptions<typeof bookFields> = listSearchOptions(bookListQuery);
 * ```
 * @since 0.3.0
 */
export interface IListSearchOptions<T extends FieldDefinitions> {
  /** Validation des paramètres d'URL par le schéma du contrat (Standard Schema). */
  validateSearch: IListQueryDefinition<T>["schema"];
  /** Middleware qui retire des URL les valeurs par défaut (page 1, taille et tri par défaut). */
  search: { middlewares: ReturnType<typeof stripSearchParams<IListQuery<T>>>[] };
}

/**
 * Options d'une route TanStack Router qui affiche une liste du contrat (`defineListQuery`) :
 * `validateSearch` valide et complète les paramètres d'URL avec le schéma du contrat (Standard
 * Schema, sans `@tanstack/zod-adapter`), et un middleware retire des liens les valeurs par
 * défaut pour garder des URL courtes (`/books` plutôt que `/books?page=1&pageSize=20`).
 *
 * À étaler dans les options de la route ; `Route.useSearch()` renvoie alors une `IListQuery`
 * typée, à passer telle quelle au `DataTable` (`query`) et à la requête de l'API. Le format des
 * paramètres (un par clé, en JSON) est celui de TanStack Router et de `@ListQuery` d'adr-nest.
 *
 * @typeParam T - Définitions des champs du contrat.
 * @param definition - Contrat de liste partagé avec le back.
 * @returns Les options `validateSearch` et `search`.
 * @example
 * ```ts
 * export const Route = createFileRoute("/books")({
 *   ...listSearchOptions(bookListQuery),
 *   component: BooksPage,
 * });
 * ```
 * @since 0.3.0
 */
export function listSearchOptions<T extends FieldDefinitions>(
  definition: IListQueryDefinition<T>,
): IListSearchOptions<T> {
  const { defaults } = definition;
  const defaultValues = {
    page: 1,
    pageSize: defaults.pageSize,
    withTotal: defaults.withTotal,
    sort: [...defaults.sort],
  } as Partial<IListQuery<T>>;
  return {
    validateSearch: definition.schema,
    search: { middlewares: [stripSearchParams<IListQuery<T>>(defaultValues)] },
  };
}
