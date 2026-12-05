import { type IPage, toListQuerySearchParams } from "@etiennea20/adr-misc/contract";
import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import { httpQueryKey } from "../http-query-key";
import { httpRequest } from "../http-request";
import { useHttpClient } from "../use-http-client";

/**
 * Options de {@link useHttpGetList}.
 *
 * @typeParam TItem - Élément de la liste.
 * @example
 * ```ts
 * const options: IUseHttpGetListOptions<IBook> = { method: "post" };
 * ```
 * @since 0.3.0
 */
export interface IUseHttpGetListOptions<TItem> extends Omit<
  UseQueryOptions<IPage<TItem>, ApiQueryError, IPage<TItem>>,
  "queryKey" | "queryFn"
> {
  /**
   * `get` (par défaut) : la requête de liste part dans l'URL ; `post` : dans le corps de
   * `POST <url>/search`, pour des filtres trop longs pour une URL.
   */
  method?: "get" | "post" | undefined;
  /** Chemin ajouté à l'URL pour `method: "post"`. Par défaut `/search`. */
  searchPath?: string | undefined;
  /** Valide la page reçue (par exemple `pageSchema(bookSchema).parse`). Par défaut : acceptée telle quelle. */
  parse?: ((data: unknown) => IPage<TItem>) | undefined;
}

/**
 * Charge une page d'une liste d'adr-nest (`@ListQuery`) : la requête de liste du contrat
 * (`filter`, `sort`, `page`, `pageSize`, `q`…) part dans l'URL, un paramètre par clé
 * (`toListQuerySearchParams`), et la réponse est une `IPage`.
 *
 * Pendant le chargement d'une nouvelle page ou d'un nouveau filtre, la page précédente reste
 * affichée (`isPlaceholderData`), sans saut du tableau. Une requête `null` met le chargement
 * en attente. À brancher sur `DataTable` (`page={books.data}`) et
 * `useListQuery` (`@etiennea20/adr-react/routing`).
 *
 * @typeParam TItem - Élément de la liste.
 * @param url - URL de la liste.
 * @param query - Requête de liste (complète ou partielle), ou `null` pour attendre.
 * @param options - Voir {@link IUseHttpGetListOptions}.
 * @returns Le résultat de `useQuery`, avec la page.
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const [query, setQuery] = useListQuery<BookListQuery>();
 * const books = useHttpGetList<IBook>("/livres", query);
 * <DataTable label="Livres" columns={columns} definition={bookListQuery} query={query}
 *   onQueryChange={setQuery} page={books.data} loading={books.isFetching} error={books.error} />;
 * ```
 * @since 0.3.0
 */
export function useHttpGetList<TItem>(
  url: string,
  query: object | null | undefined,
  options: IUseHttpGetListOptions<TItem> = {},
): UseQueryResult<IPage<TItem>, ApiQueryError> {
  const client = useHttpClient();
  const { method = "get", searchPath = "/search", parse, ...queryOptions } = options;
  return useQuery({
    placeholderData: keepPreviousData,
    ...queryOptions,
    ...(query ? {} : { enabled: false }),
    queryKey: httpQueryKey(url, query ?? {}),
    queryFn: ({ signal }) =>
      httpRequest(
        () =>
          method === "post"
            ? client.post(`${url}${searchPath}`, query, { signal })
            : client.get(url, { params: toListQuerySearchParams(query ?? {}), signal }),
        parse,
      ),
  });
}
