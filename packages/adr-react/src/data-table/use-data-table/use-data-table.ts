import type { IPage } from "@etiennea20/adr-misc/contract";
import { useState } from "react";

import { applyClientQuery } from "../client-rows";
import type {
  DataTableDensity,
  IDataTableColumn,
  IDataTableDefinition,
  IDataTableQuery,
} from "../data-table-types";

/**
 * Contrat de liste lu par le tableau (voir `IDataTableDefinition`).
 *
 * @internal
 */
export type ITableDefinition = IDataTableDefinition;

/**
 * Colonnes masquées et densité choisies par l'utilisateur.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param columns - Colonnes déclarées.
 * @param defaultDensity - Densité initiale.
 * @returns L'état d'affichage et ses modificateurs.
 * @internal
 */
export function useDisplayState<TRow>(
  columns: readonly IDataTableColumn<TRow>[],
  defaultDensity: DataTableDensity,
): {
  hidden: ReadonlySet<string>;
  toggleColumn: (field: string) => void;
  density: DataTableDensity;
  setDensity: (density: DataTableDensity) => void;
  hoverColumn: string | null;
  setHoverColumn: (field: string | null) => void;
} {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(
    () => new Set(columns.filter((column) => column.hidden).map((column) => column.field)),
  );
  const [density, setDensity] = useState(defaultDensity);
  const [hoverColumn, setHoverColumn] = useState<string | null>(null);
  const toggleColumn = (field: string): void => {
    const next = new Set(hidden);
    if (!next.delete(field)) next.add(field);
    // Toujours au moins une colonne visible.
    if (next.size < columns.length) setHidden(next);
  };
  return { hidden, toggleColumn, density, setDensity, hoverColumn, setHoverColumn };
}

/**
 * Lignes de la page et pagination : celles de la page du serveur (`IPage`), sinon calculées en
 * mémoire à partir de toutes les lignes.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param source - Page du serveur (`page`, mode serveur) ou toutes les lignes (`rows`, mode local).
 * @param columns - Colonnes déclarées (recherche et tri en mémoire).
 * @param query - Requête du tableau.
 * @returns Les lignes de la page, le total (si connu) et l'existence d'une page suivante.
 * @internal
 */
export function pageView<TRow>(
  source: { page?: IPage<TRow> | undefined; rows?: readonly TRow[] | undefined },
  columns: readonly IDataTableColumn<TRow>[],
  query: IDataTableQuery,
): { rows: readonly TRow[]; total: number | undefined; hasNextPage: boolean } {
  if (source.page) {
    return {
      rows: source.page.items,
      total: source.page.total,
      hasNextPage: source.page.hasNextPage,
    };
  }
  const { pageRows, total } = applyClientQuery(source.rows ?? [], columns, query);
  return { rows: pageRows, total, hasNextPage: query.page * query.pageSize < total };
}

/**
 * Colonnes triables : selon le contrat s'il est fourni, sinon toutes (mode local) ; une colonne
 * peut l'imposer (`sortable`).
 *
 * @typeParam TRow - Type d'une ligne.
 * @param columns - Colonnes déclarées.
 * @param definition - Contrat de liste.
 * @returns Les champs triables.
 * @internal
 */
export function sortableFields<TRow>(
  columns: readonly IDataTableColumn<TRow>[],
  definition: ITableDefinition | undefined,
): ReadonlySet<string> {
  return new Set(
    columns
      .filter(
        (column) =>
          column.sortable ??
          (definition ? definition.fields[column.field]?.sortable === true : true),
      )
      .map((column) => column.field),
  );
}

/**
 * Nombre de conditions d'un filtre (badge du bouton « Filtres »).
 *
 * @param filter - Filtre courant.
 * @returns Le nombre de conditions (feuilles de l'arbre).
 * @internal
 */
export function countConditions(filter: IDataTableQuery["filter"]): number {
  if (!filter) return 0;
  if ("field" in filter) return 1;
  if ("not" in filter) return countConditions(filter.not);
  const children = "and" in filter ? filter.and : filter.or;
  return children.reduce((sum, child) => sum + countConditions(child), 0);
}
