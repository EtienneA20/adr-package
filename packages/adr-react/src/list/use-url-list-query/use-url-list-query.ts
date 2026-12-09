import { isEqual } from "@etiennea20/adr-misc";
import {
  type FieldDefinitions,
  type IListQuery,
  type IListQueryDefinition,
  type ListQueryInput,
  toListQuerySearchParams,
} from "@etiennea20/adr-misc/contract";
import { useCallback, useMemo } from "react";

import type { IUrlAdapter } from "../url-adapter";

/**
 * Options de {@link useUrlListQuery}.
 *
 * @example
 * ```ts
 * const options: IUseUrlListQueryOptions = { replace: true };
 * ```
 * @since 0.4.0
 */
export interface IUseUrlListQueryOptions {
  /**
   * Remplace l'entrée de l'historique au lieu d'en ajouter une. Par défaut `false` : le bouton
   * « Précédent » du navigateur revient à la page ou au filtre d'avant.
   */
  replace?: boolean | undefined;
}

/** Clés d'une requête de liste dans l'URL (`IListQuery`) : les autres paramètres sont conservés. */
const LIST_QUERY_KEYS: ReadonlySet<string> = new Set([
  "filter",
  "q",
  "sort",
  "page",
  "pageSize",
  "fields",
  "withTotal",
]);

/**
 * Requête de liste lue dans les paramètres d'URL. Une URL invalide (modifiée à la main, contrat
 * qui a changé) donne la requête par défaut plutôt qu'une erreur.
 *
 * @param definition - Contrat de liste.
 * @param params - Paramètres d'URL.
 * @returns La requête validée.
 */
function readQuery<T extends FieldDefinitions>(
  definition: IListQueryDefinition<T>,
  params: Readonly<Record<string, string>>,
): IListQuery<T> {
  const result = definition.searchParamsSchema.safeParse(params);
  return result.success ? result.data : definition.schema.parse({});
}

/**
 * Paramètres d'URL d'une requête : valeurs par défaut retirées (URL courtes, comme
 * `listSearchOptions`), paramètres étrangers à la liste conservés.
 *
 * @param definition - Contrat de liste.
 * @param params - Paramètres d'URL courants.
 * @param next - Nouvelle requête, validée par le contrat.
 * @returns Les nouveaux paramètres d'URL.
 */
function writeParams<T extends FieldDefinitions>(
  definition: IListQueryDefinition<T>,
  params: Readonly<Record<string, string>>,
  next: IListQuery<T>,
): Record<string, string> {
  const { defaults } = definition;
  const others = Object.entries(params).filter(([key]) => !LIST_QUERY_KEYS.has(key));
  const list = toListQuerySearchParams({
    ...next,
    page: next.page === 1 ? undefined : next.page,
    pageSize: next.pageSize === defaults.pageSize ? undefined : next.pageSize,
    withTotal: next.withTotal === defaults.withTotal ? undefined : next.withTotal,
    sort: isEqual(next.sort, defaults.sort) ? undefined : next.sort,
  });
  return { ...Object.fromEntries(others), ...list };
}

/**
 * Lit et modifie une requête de liste dans l'URL, quel que soit le routeur, comme un
 * `useState` partageable : un lien copié, un rechargement ou le bouton « Précédent » retrouvent
 * la même page, le même tri et les mêmes filtres.
 *
 * À utiliser hors de TanStack Router (qui a `useListQuery` dans `@etiennea20/adr-react/routing`),
 * avec l'adaptateur du routeur : `useNextUrlAdapter()` (`@etiennea20/adr-react/next`),
 * `useMemoryUrlAdapter()` pour une liste sans URL, ou un {@link IUrlAdapter} maison. Les
 * paramètres sont validés par le contrat (une URL invalide donne la requête par défaut),
 * encodés comme le lit l'API (`toListQuerySearchParams`) et les valeurs par défaut sont
 * retirées de l'URL. Les paramètres qui n'appartiennent pas à la liste sont conservés. La
 * fonction de mise à jour valide la requête avec `definition.schema` et lève son erreur zod si
 * elle est invalide.
 *
 * @typeParam T - Définitions des champs du contrat.
 * @param definition - Contrat de liste partagé avec le back.
 * @param adapter - Accès aux paramètres d'URL, renvoyé par un hook adaptateur.
 * @param options - Voir {@link IUseUrlListQueryOptions}.
 * @returns La requête courante (valeurs par défaut appliquées) et la fonction qui la remplace.
 * @example
 * ```tsx
 * "use client";
 *
 * export function Books() {
 *   const [query, setQuery] = useUrlListQuery(bookListQuery, useNextUrlAdapter());
 *   const books = useHttpGetList<IBook>("/api/livres", query);
 *   return <DataTable label="Livres" columns={columns} definition={bookListQuery}
 *     query={query} onQueryChange={setQuery} page={books.data} loading={books.isFetching} />;
 * }
 * ```
 * @since 0.4.0
 */
export function useUrlListQuery<T extends FieldDefinitions>(
  definition: IListQueryDefinition<T>,
  adapter: IUrlAdapter,
  options: IUseUrlListQueryOptions = {},
): readonly [IListQuery<T>, (next: ListQueryInput<T>) => void] {
  const replace = options.replace ?? false;
  const { params, navigate } = adapter;
  const query = useMemo(() => readQuery(definition, params), [definition, params]);
  const setQuery = useCallback(
    (next: ListQueryInput<T>) => {
      navigate(writeParams(definition, params, definition.schema.parse(next)), { replace });
    },
    [definition, params, navigate, replace],
  );
  return [query, setQuery] as const;
}
