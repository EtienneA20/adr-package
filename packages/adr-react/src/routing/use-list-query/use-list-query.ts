import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback } from "react";

/**
 * Options de {@link useListQuery}.
 *
 * @example
 * ```ts
 * const options: IUseListQueryOptions = { replace: true };
 * ```
 * @since 0.3.0
 */
export interface IUseListQueryOptions {
  /**
   * Remplace l'entrée de l'historique au lieu d'en ajouter une. Par défaut `false` : le bouton
   * « Précédent » du navigateur revient à la page ou au filtre d'avant.
   */
  replace?: boolean | undefined;
}

/**
 * Lit et modifie la requête de liste dans l'URL de la route courante (TanStack Router), comme
 * un `useState` partageable : un lien copié, un rechargement ou le bouton « Précédent »
 * retrouvent la même page, le même tri et les mêmes filtres.
 *
 * À utiliser dans le composant d'une route déclarée avec `listSearchOptions(definition)`, qui
 * valide les paramètres (valeurs par défaut appliquées) et retire de l'URL ceux qui valent leur
 * défaut. Se branche directement sur `DataTable` (`query` et `onQueryChange`) et
 * `useHttpGetList` (`@etiennea20/adr-react/fetch`).
 *
 * @typeParam TQuery - Requête de liste de la route (sortie du contrat).
 * @param options - Voir {@link IUseListQueryOptions}.
 * @returns La requête courante et la fonction qui la remplace.
 * @example
 * ```tsx
 * export const Route = createFileRoute("/livres")({
 *   ...listSearchOptions(bookListQuery),
 *   component: Books,
 * });
 *
 * function Books() {
 *   const [query, setQuery] = useListQuery<BookListQuery>();
 *   const books = useHttpGetList<IBook>("/livres", query);
 *   return <DataTable label="Livres" columns={columns} definition={bookListQuery}
 *     query={query} onQueryChange={setQuery} page={books.data} loading={books.isFetching} />;
 * }
 * ```
 * @since 0.3.0
 */
export function useListQuery<TQuery extends object>(
  options: IUseListQueryOptions = {},
): readonly [TQuery, (next: TQuery) => void] {
  const replace = options.replace ?? false;
  // Route non connue du package : lecture non stricte, typée par l'appelant (sortie du contrat).
  const query = useSearch({ strict: false }) as TQuery;
  const navigate = useNavigate();
  const setQuery = useCallback(
    (next: TQuery) => {
      void navigate({ to: ".", search: next, replace });
    },
    [navigate, replace],
  );
  return [query, setQuery] as const;
}
