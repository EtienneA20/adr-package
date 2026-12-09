import { useCallback, useMemo, useState } from "react";

import type { IUrlAdapter } from "../url-adapter";

/**
 * Adaptateur d'URL en mémoire : les paramètres vivent dans l'état du composant, l'URL de la
 * page n'est jamais modifiée.
 *
 * À utiliser avec `useUrlListQuery` pour une liste qui ne doit pas être reliée à l'URL (liste
 * dans une boîte de dialogue, deux listes sur la même page) et dans les tests. Sans
 * historique, l'option `replace` est sans effet.
 *
 * @param initialParams - Paramètres de départ, une valeur texte par clé. Lus au premier rendu
 * seulement.
 * @returns L'adaptateur, stable tant que les paramètres ne changent pas.
 * @example
 * ```tsx
 * function BookPicker() {
 *   const [query, setQuery] = useUrlListQuery(bookListQuery, useMemoryUrlAdapter());
 *   const books = useHttpGetList<IBook>("/livres", query);
 *   return <DataTable label="Livres" columns={columns} definition={bookListQuery}
 *     query={query} onQueryChange={setQuery} page={books.data} />;
 * }
 * ```
 * @since 0.4.0
 */
export function useMemoryUrlAdapter(
  initialParams: Readonly<Record<string, string>> = {},
): IUrlAdapter {
  const [params, setParams] = useState(initialParams);
  const navigate = useCallback((next: Readonly<Record<string, string>>) => {
    setParams({ ...next });
  }, []);
  return useMemo(() => ({ params, navigate }), [params, navigate]);
}
