import { isDefined } from "@etiennea20/adr-misc";
import { useMutationState, type UseMutationResult } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import type { CrudId } from "../../crud";
import type { ApiQueryError } from "../create-api-query-client";
import { crudItemUrl } from "../crud-item-url";
import { useHttpDelete } from "../use-http-delete";
import { useHttpPatch } from "../use-http-patch";
import { useHttpPost } from "../use-http-post";
import { useHttpPut } from "../use-http-put";

/** Premier élément des clés de mutation posées par les écritures CRUD. */
const CRUD_MUTATION_KEY = "adr-react/crud";

/**
 * Options de {@link useHttpCrudMutations}.
 *
 * @typeParam TItem - Entité de la ressource.
 * @example
 * ```ts
 * const options: IUseHttpCrudMutationsOptions<IBook> = { updateMethod: "put", parseItem: bookSchema.parse };
 * ```
 * @since 0.4.0
 */
export interface IUseHttpCrudMutationsOptions<TItem> {
  /** Méthode de modification. Par défaut `patch` (convention d'adr-nest). */
  updateMethod?: "patch" | "put" | undefined;
  /** Valide une entité reçue (fiche, création, modification). */
  parseItem?: ((data: unknown) => TItem) | undefined;
  /**
   * `false` : aucune snackbar pour les écritures de cette ressource. Sans effet hors d'un
   * `HttpSnackbarProvider` (`@etiennea20/adr-react/http-snackbar`). Par défaut `true`.
   */
  snackbar?: boolean | undefined;
}

/**
 * Variables de la modification de `useHttpCrud` et {@link useHttpCrudMutations} :
 * l'identifiant (dans l'URL) et les champs envoyés.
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
 * Écritures renvoyées par {@link useHttpCrudMutations} (et par `useHttpCrud`).
 *
 * @typeParam TItem - Entité de la ressource.
 * @typeParam TCreate - Corps de la création.
 * @typeParam TUpdate - Corps de la modification.
 * @example
 * ```ts
 * const books: IHttpCrudMutations<IBook, ICreateBook, IUpdateBook> = useHttpCrudMutations("/livres");
 * ```
 * @since 0.4.0
 */
export interface IHttpCrudMutations<TItem, TCreate, TUpdate> {
  /** Création (`POST <ressource>`). */
  create: UseMutationResult<TItem, ApiQueryError, TCreate>;
  /** Modification (`PATCH` ou `PUT <ressource>/<id>`), avec `{ id, data }`. */
  update: UseMutationResult<TItem, ApiQueryError, ICrudUpdateVariables<TUpdate>>;
  /** Suppression (`DELETE <ressource>/<id>`), avec l'identifiant. */
  remove: UseMutationResult<unknown, ApiQueryError, CrudId>;
  /**
   * Identifiants dont une modification ou une suppression est en cours, tels que passés à
   * `mutate`. Partagé par tous les hooks CRUD de la même URL de ressource, y compris les envois
   * simultanés (contrairement à `update.variables`, qui ne garde que le dernier).
   */
  pendingIds: ReadonlySet<CrudId>;
  /**
   * Indique si une modification ou une suppression de l'entité est en cours (`3` et `"3"` sont
   * le même identifiant). Pratique pour désactiver la ligne d'une liste.
   */
  isPending: (id: CrudId) => boolean;
}

/**
 * Indique si une valeur est un identifiant CRUD.
 *
 * @param value - Valeur à tester.
 * @returns `true` pour une chaîne ou un nombre.
 */
function isCrudId(value: unknown): value is CrudId {
  return typeof value === "string" || typeof value === "number";
}

/**
 * Identifiant visé par une mutation CRUD en cours : `{ id }` pour une modification,
 * l'identifiant lui-même pour une suppression.
 *
 * @param variables - Variables de la mutation.
 * @returns L'identifiant, ou `undefined` s'il est illisible.
 */
function targetIdOf(variables: unknown): CrudId | undefined {
  if (isCrudId(variables)) return variables;
  if (typeof variables === "object" && variables !== null && "id" in variables) {
    return isCrudId(variables.id) ? variables.id : undefined;
  }
  return undefined;
}

/**
 * Identifiants visés par les modifications et suppressions en cours d'une ressource. Lus dans le
 * cache de mutations de TanStack Query (clé de la ressource), pour que deux composants qui
 * écrivent sur la même ressource voient les mêmes lignes en cours.
 *
 * @param resourceUrl - URL de la collection.
 * @returns Les identifiants en cours et le test associé.
 */
function usePendingIds(
  resourceUrl: string,
): Pick<IHttpCrudMutations<unknown, unknown, unknown>, "pendingIds" | "isPending"> {
  const targets = useMutationState({
    filters: {
      mutationKey: [CRUD_MUTATION_KEY, resourceUrl],
      status: "pending",
      predicate: (mutation) => mutation.options.mutationKey?.[2] !== "create",
    },
    select: (mutation) => targetIdOf(mutation.state.variables),
  });
  const pendingIds = useMemo(() => new Set(targets.filter(isDefined)), [targets]);
  const keys = useMemo(() => new Set([...pendingIds].map(String)), [pendingIds]);
  const isPending = useCallback((id: CrudId) => keys.has(String(id)), [keys]);
  return { pendingIds, isPending };
}

/**
 * Écritures d'une ressource REST d'adr-nest, sans la liste ni la fiche : création, modification
 * et suppression avec les conventions des hooks `useHttp*` (erreurs au format d'API, cache de
 * la ressource rafraîchi après chaque écriture), et les identifiants en cours d'écriture.
 *
 * À utiliser quand la liste est déjà chargée ailleurs (autre composant, `useHttpGetList` avec
 * des options propres), dans une fenêtre de modification ou dans une ligne de liste qui se
 * désactive pendant l'envoi (`isPending(todo.id)`). Pour une page complète (liste, fiche et
 * écritures), utiliser `useHttpCrud`, qui renvoie les mêmes écritures.
 *
 * @typeParam TItem - Entité de la ressource.
 * @typeParam TCreate - Corps de la création.
 * @typeParam TUpdate - Corps de la modification.
 * @param resourceUrl - URL de la collection (`/livres`).
 * @param options - Voir {@link IUseHttpCrudMutationsOptions}.
 * @returns Les écritures et les identifiants en cours.
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const todos = useHttpCrudMutations<ITodo, ICreateTodo, IUpdateTodo>("/todos");
 *
 * <Checkbox
 *   checked={todo.done}
 *   disabled={todos.isPending(todo.id)}
 *   onChange={(event) => todos.update.mutate({ id: todo.id, data: { done: event.target.checked } })}
 * />;
 * ```
 * @since 0.4.0
 */
export function useHttpCrudMutations<TItem, TCreate = Partial<TItem>, TUpdate = Partial<TItem>>(
  resourceUrl: string,
  options: IUseHttpCrudMutationsOptions<TItem> = {},
): IHttpCrudMutations<TItem, TCreate, TUpdate> {
  const { parseItem, snackbar } = options;
  const updateOptions = {
    mutationKey: [CRUD_MUTATION_KEY, resourceUrl, "update"],
    body: (variables: ICrudUpdateVariables<TUpdate>) => variables.data,
    parse: parseItem,
    snackbar,
  };
  const updateUrl = (variables: ICrudUpdateVariables<TUpdate>): string =>
    crudItemUrl(resourceUrl, variables.id);
  const patch = useHttpPatch<TItem, ICrudUpdateVariables<TUpdate>>(updateUrl, updateOptions);
  const put = useHttpPut<TItem, ICrudUpdateVariables<TUpdate>>(updateUrl, updateOptions);

  return {
    create: useHttpPost<TItem, TCreate>(resourceUrl, {
      mutationKey: [CRUD_MUTATION_KEY, resourceUrl, "create"],
      parse: parseItem,
      snackbar,
    }),
    update: options.updateMethod === "put" ? put : patch,
    remove: useHttpDelete<unknown, CrudId>((id) => crudItemUrl(resourceUrl, id), {
      mutationKey: [CRUD_MUTATION_KEY, resourceUrl, "remove"],
      snackbar,
    }),
    ...usePendingIds(resourceUrl),
  };
}
