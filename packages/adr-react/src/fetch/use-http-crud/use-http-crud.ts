import type { IPage } from "@etiennea20/adr-misc/contract";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";

import type { CrudId } from "../../crud";
import type { ApiQueryError } from "../create-api-query-client";
import { useHttpDelete } from "../use-http-delete";
import { useHttpGet } from "../use-http-get";
import { useHttpGetList } from "../use-http-get-list";
import { useHttpPatch } from "../use-http-patch";
import { useHttpPost } from "../use-http-post";
import { useHttpPut } from "../use-http-put";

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
export interface IUseHttpCrudOptions<TItem> {
  /** Requête de la liste ; sans elle (ou `null`), la liste n'est pas chargée. */
  listQuery?: object | null | undefined;
  /** Identifiant de la fiche à charger ; sans lui (ou `null`), la fiche n'est pas chargée. */
  id?: CrudId | null | undefined;
  /** Méthode de modification. Par défaut `patch` (convention d'adr-nest). */
  updateMethod?: "patch" | "put" | undefined;
  /** Valide une entité reçue (fiche, création, modification). */
  parseItem?: ((data: unknown) => TItem) | undefined;
  /** Valide une page reçue. */
  parsePage?: ((data: unknown) => IPage<TItem>) | undefined;
}

/**
 * Variables de la modification de {@link useHttpCrud} : l'identifiant (dans l'URL) et les
 * champs envoyés.
 *
 * @typeParam TUpdate - Corps de la modification.
 * @example
 * ```ts
 * const variables: ICrudUpdateVariables<IUpdateBook> = { id: "b-42", data: { title: "Dune" } };
 * ```
 * @since 0.3.0
 */
export interface ICrudUpdateVariables<TUpdate> {
  /** Identifiant de l'entité. */
  id: CrudId;
  /** Champs envoyés. */
  data: TUpdate;
}

/**
 * Requêtes et écritures renvoyées par {@link useHttpCrud}.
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
export interface IHttpCrud<TItem, TCreate, TUpdate> {
  /** Page de la liste (`GET <ressource>`), si `listQuery` est fourni. */
  list: UseQueryResult<IPage<TItem>, ApiQueryError>;
  /** Fiche (`GET <ressource>/<id>`), si `id` est fourni. */
  detail: UseQueryResult<TItem, ApiQueryError>;
  /** Création (`POST <ressource>`). */
  create: UseMutationResult<TItem, ApiQueryError, TCreate>;
  /** Modification (`PATCH` ou `PUT <ressource>/<id>`), avec `{ id, data }`. */
  update: UseMutationResult<TItem, ApiQueryError, ICrudUpdateVariables<TUpdate>>;
  /** Suppression (`DELETE <ressource>/<id>`), avec l'identifiant. */
  remove: UseMutationResult<unknown, ApiQueryError, CrudId>;
}

/**
 * URL d'une entité de la ressource.
 *
 * @param resourceUrl - URL de la collection.
 * @param id - Identifiant.
 * @returns L'URL de l'entité.
 */
function itemUrl(resourceUrl: string, id: CrudId): string {
  return `${resourceUrl}/${encodeURIComponent(String(id))}`;
}

/**
 * Toutes les opérations d'une ressource REST d'adr-nest à partir de son URL : liste paginée,
 * fiche, création, modification et suppression, avec les conventions des hooks `useHttp*`
 * (erreurs au format d'API, cache rafraîchi après chaque écriture).
 *
 * À utiliser dans une page de gestion d'une entité, avec `useCrudDisclosure` pour la fenêtre
 * de création ou de modification et `RHFForm` pour le formulaire (`create.mutateAsync` comme
 * `onSubmit` : les erreurs de validation du back vont sur les champs).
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
  const updateOptions = {
    body: (variables: ICrudUpdateVariables<TUpdate>) => variables.data,
    parse: parseItem,
  };
  const updateUrl = (variables: ICrudUpdateVariables<TUpdate>): string =>
    itemUrl(resourceUrl, variables.id);
  const patch = useHttpPatch<TItem, ICrudUpdateVariables<TUpdate>>(updateUrl, updateOptions);
  const put = useHttpPut<TItem, ICrudUpdateVariables<TUpdate>>(updateUrl, updateOptions);

  return {
    list: useHttpGetList<TItem>(resourceUrl, listQuery, { parse: parsePage }),
    detail: useHttpGet<TItem>(id === null || id === undefined ? null : itemUrl(resourceUrl, id), {
      parse: parseItem,
    }),
    create: useHttpPost<TItem, TCreate>(resourceUrl, { parse: parseItem }),
    update: options.updateMethod === "put" ? put : patch,
    remove: useHttpDelete<unknown, CrudId>((removedId) => itemUrl(resourceUrl, removedId)),
  };
}
