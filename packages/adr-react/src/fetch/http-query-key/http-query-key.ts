import type { QueryKey } from "@tanstack/react-query";

/** Premier élément de toutes les clés des hooks `useHttp*`. */
const HTTP_KEY_ROOT = "http";

/**
 * Clé TanStack Query des hooks `useHttp*` : `["http", ...segments de l'URL, paramètres]`.
 *
 * Les segments séparés rendent l'invalidation hiérarchique : la clé de `"/livres"` (sans
 * paramètres) couvre la liste (`"/livres"` avec sa requête) et chaque fiche (`"/livres/42"`).
 * À utiliser pour invalider ou précharger à la main (`queryClient.invalidateQueries`).
 *
 * @param url - URL de la ressource (la partie après `?` est ignorée).
 * @param params - Paramètres de la requête, s'il y en a.
 * @returns La clé.
 * @example
 * ```ts
 * httpQueryKey("/livres/42"); // ["http", "livres", "42"]
 * httpQueryKey("/livres", { page: 2 }); // ["http", "livres", { page: 2 }]
 * await queryClient.invalidateQueries({ queryKey: httpQueryKey("/livres") });
 * ```
 * @since 0.3.0
 */
export function httpQueryKey(url: string, params?: object): QueryKey {
  const [path = ""] = url.split("?");
  const segments = path.split("/").filter((segment) => segment !== "");
  return params === undefined ? [HTTP_KEY_ROOT, ...segments] : [HTTP_KEY_ROOT, ...segments, params];
}
