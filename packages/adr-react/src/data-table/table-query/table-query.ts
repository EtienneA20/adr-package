import { useState } from "react";

import type { IDataTableQuery } from "../data-table-types";

/**
 * Requête pilotée par le tableau (voir `IDataTableQuery`).
 *
 * @internal
 */
export type ITableQuery = IDataTableQuery;

/** Clés dont la modification ramène à la première page. */
const RESET_PAGE_KEYS: readonly (keyof ITableQuery)[] = ["sort", "pageSize", "q", "filter"];

/**
 * Requête du tableau : celle du contrat de liste fournie par l'appelant (mode serveur, par
 * exemple les paramètres d'URL de TanStack Router), sinon un état local (mode local). Toute
 * modification du tri, de la taille de page, de la recherche ou du filtre revient à la page 1.
 *
 * @typeParam TQuery - Requête complète de l'appelant (`IListQuery` d'un contrat), dont les
 *   autres clés (`fields`, `withTotal`) sont conservées.
 * @param query - Requête contrôlée (mode serveur).
 * @param onQueryChange - Reçoit la nouvelle requête (mode serveur).
 * @param defaultPageSize - Taille de page initiale en mode local.
 * @returns La requête courante et sa mise à jour.
 * @internal
 */
export function useTableQuery<TQuery extends ITableQuery>(
  query: TQuery | undefined,
  onQueryChange: ((query: TQuery) => void) | undefined,
  defaultPageSize: number,
): { query: ITableQuery; update: (patch: Partial<ITableQuery>) => void } {
  const [local, setLocal] = useState<ITableQuery>({ sort: [], page: 1, pageSize: defaultPageSize });
  const current: ITableQuery = query ?? local;
  const update = (patch: Partial<ITableQuery>): void => {
    const resetPage = RESET_PAGE_KEYS.some((key) => key in patch) && !("page" in patch);
    const next = { ...current, ...patch, ...(resetPage ? { page: 1 } : {}) };
    if (query && onQueryChange) onQueryChange({ ...query, ...next, sort: [...next.sort] });
    else setLocal(next);
  };
  return { query: current, update };
}
