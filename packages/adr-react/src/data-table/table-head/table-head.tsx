import type { ISortItem } from "@etiennea20/adr-misc/contract";
import { Checkbox, TableCell, TableHead, TableRow, TableSortLabel } from "@mui/material";
import type { MouseEvent, ReactElement } from "react";

import type { IDataTableColumn } from "../data-table-types";
import { cellSx, hoverHandlers, type ITableLayout } from "../table-layout";

/**
 * Props de {@link DataTableHead}.
 *
 * @typeParam TRow - Type d'une ligne.
 * @internal
 */
export interface IDataTableHeadProps<TRow> {
  /** Colonnes visibles. */
  columns: readonly IDataTableColumn<TRow>[];
  /** Colonnes triables, par champ. */
  sortable: ReadonlySet<string>;
  /** Tri courant. */
  sort: readonly ISortItem[];
  /** Nombre maximal de critères de tri (Maj + clic ajoute un critère). */
  maxSortFields: number;
  /** Change le tri. */
  onSortChange: (sort: ISortItem[]) => void;
  /** État de la case « tout sélectionner » de la page, ou `undefined` sans sélection. */
  selectAll?: { checked: boolean; indeterminate: boolean; onToggle: () => void } | undefined;
  /** Colonne d'actions présente. */
  hasActions: boolean;
  /** Réglages d'affichage. */
  layout: ITableLayout;
}

/**
 * Nouveau tri après un clic sur une colonne : croissant, décroissant puis aucun ; avec Maj, le
 * critère est ajouté aux précédents (dans la limite permise), sinon il les remplace.
 *
 * @param sort - Tri courant.
 * @param field - Colonne cliquée.
 * @param additive - Maj enfoncée.
 * @param max - Nombre maximal de critères.
 * @returns Le nouveau tri.
 * @internal
 */
export function nextSort(
  sort: readonly ISortItem[],
  field: string,
  additive: boolean,
  max: number,
): ISortItem[] {
  const current = sort.find((item) => item.field === field);
  const others = additive ? sort.filter((item) => item.field !== field) : [];
  if (current?.direction === "desc") return others;
  const item: ISortItem = { field, direction: current ? "desc" : "asc" };
  return [...others, item].slice(-Math.max(1, max));
}

/**
 * En-tête du tableau : titres, tri (avec `aria-sort`), case « tout sélectionner » de la page.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Voir {@link IDataTableHeadProps}.
 * @returns L'en-tête.
 * @internal
 */
export function DataTableHead<TRow>(props: IDataTableHeadProps<TRow>): ReactElement {
  const { columns, sort, layout } = props;
  return (
    <TableHead>
      <TableRow>
        {props.selectAll ? (
          <TableCell padding="checkbox">
            <Checkbox
              checked={props.selectAll.checked}
              indeterminate={props.selectAll.indeterminate}
              onChange={props.selectAll.onToggle}
              slotProps={{ input: { "aria-label": "Sélectionner toutes les lignes de la page" } }}
            />
          </TableCell>
        ) : null}
        {columns.map((column) => {
          const active = sort.find((item) => item.field === column.field);
          return (
            <TableCell
              key={column.field}
              align={column.align}
              sortDirection={active?.direction ?? false}
              sx={cellSx(column, layout, true)}
              {...hoverHandlers(column.field, layout)}
            >
              {props.sortable.has(column.field) ? (
                <TableSortLabel
                  active={active !== undefined}
                  direction={active?.direction ?? "asc"}
                  onClick={(event: MouseEvent) => {
                    props.onSortChange(
                      nextSort(sort, column.field, event.shiftKey, props.maxSortFields),
                    );
                  }}
                >
                  {column.header}
                </TableSortLabel>
              ) : (
                column.header
              )}
            </TableCell>
          );
        })}
        {props.hasActions ? <TableCell align="right">Actions</TableCell> : null}
      </TableRow>
    </TableHead>
  );
}
