import { isNil } from "@etiennea20/adr-misc";
import type { IPage } from "@etiennea20/adr-misc/contract";
import type { UseQueryResult } from "@tanstack/react-query";

import type { CrudId } from "../../crud";
import type { ApiQueryError } from "../create-api-query-client";
import { crudItemUrl } from "../crud-item-url";
import {
  type IHttpCrudMutations,
  type IUseHttpCrudMutationsOptions,
  useHttpCrudMutations,
} from "../use-http-crud-mutations";
import { useHttpGet } from "../use-http-get";
import { useHttpGetList } from "../use-http-get-list";

/**
 * Options de {@link useHttpCrud}.
 *
 * @typeParam TItem - Entité de la ressource.
 * @example
 * ```ts
 * const options: IUseHttpCrudOptions<IBook> = { listQuery: query, id: selectedId };
 * ```
 * @since 0.3.0
 */
export interface IUseHttpCrudOptions<TItem> extends IUseHttpCrudMutationsOptions<TItem> {
  /** Requête de la liste ; sans elle (ou `null`), la liste n'est pas chargée. */
  listQuery?: object | null | undefined;
  /** Identifiant de la fiche à charger ; sans lui (ou `null`), la fiche n'est pas chargée. */
  id?: CrudId | null | undefined;
  /** Valide une page reçue. */
  parsePage?: ((data: unknown) => IPage<TItem>) | undefined;
}

/**
 * Requêtes et écritures renvoyées par {@link useHttpCrud} : la liste, la fiche, et les
 * écritures de `useHttpCrudMutations` (`create`, `update`, `remove`, `pendingIds`,
 * `isPending`).
 *
 * @typeParam TItem - Entité de la ressource.
 * @typeParam TCreate - Corps de la création.
 * @typeParam TUpdate - Corps de la modification.
 * @example
 * ```ts
 * const books: IHttpCrud<IBook, ICreateBook, IUpdateBook> = useHttpCrud("/livres");
 * ```
 * @since 0.3.0
 */
export interface IHttpCrud<TItem, TCreate, TUpdate> extends IHttpCrudMutations<
  TItem,
  TCreate,
  TUpdate
> {
  /** Page de la liste (`GET <ressource>`), si `listQuery` est fourni. */
  list: UseQueryResult<IPage<TItem>, ApiQueryError>;
  /** Fiche (`GET <ressource>/<id>`), si `id` est fourni. */
  detail: UseQueryResult<TItem, ApiQueryError>;
}

/**
 * Toutes les opérations d'une ressource REST d'adr-nest à partir de son URL : liste paginée,
 * fiche, création, modification et suppression, avec les conventions des hooks `useHttp*`
 * (erreurs au format d'API, cache rafraîchi après chaque écriture).
 *
 * À utiliser dans une page de gestion d'une entité, avec `useCrudDisclosure` pour la fenêtre
 * de création ou de modification et `RHFForm` pour le formulaire (`create.mutateAsync` comme
 * `onSubmit` : les erreurs de validation du back vont sur les champs). Pour les écritures
 * seules (la liste est chargée ailleurs), utiliser `useHttpCrudMutations`.
 *
 * @typeParam TItem - Entité de la ressource.
 * @typeParam TCreate - Corps de la création.
 * @typeParam TUpdate - Corps de la modification.
 * @param resourceUrl - URL de la collection (`/livres`).
 * @param options - Voir {@link IUseHttpCrudOptions}.
 * @returns Les requêtes et écritures.
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const [query, setQuery] = useListQuery<BookListQuery>();
 * const crud = useCrudDisclosure<IBook>();
 * const books = useHttpCrud<IBook, ICreateBook, IUpdateBook>("/livres", { listQuery: query });
 *
 * const save = (values: ICreateBook) =>
 *   crud.item ? books.update.mutateAsync({ id: crud.item.id, data: values }) : books.create.mutateAsync(values);
 * <DataTable label="Livres" columns={columns} page={books.list.data} query={query} onQueryChange={setQuery} />;
 * ```
 * @since 0.3.0
 */
export function useHttpCrud<TItem, TCreate = Partial<TItem>, TUpdate = Partial<TItem>>(
  resourceUrl: string,
  options: IUseHttpCrudOptions<TItem> = {},
): IHttpCrud<TItem, TCreate, TUpdate> {
  const { listQuery, id, parseItem, parsePage } = options;
  return {
    list: useHttpGetList<TItem>(resourceUrl, listQuery, { parse: parsePage }),
    detail: useHttpGet<TItem>(isNil(id) ? null : crudItemUrl(resourceUrl, id), {
      parse: parseItem,
    }),
    ...useHttpCrudMutations<TItem, TCreate, TUpdate>(resourceUrl, options),
  };
}
