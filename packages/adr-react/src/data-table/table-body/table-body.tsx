import { Checkbox, TableBody, TableCell, TableRow } from "@mui/material";
import type { KeyboardEvent, ReactElement, ReactNode } from "react";

import { cellText, cellValue } from "../client-rows";
import type { IDataTableColumn } from "../data-table-types";
import { cellSx, hoverHandlers, type ITableLayout } from "../table-layout";

/**
 * Props de {@link DataTableBody}.
 *
 * @typeParam TRow - Type d'une ligne.
 * @internal
 */
export interface IDataTableBodyProps<TRow> {
  /** Lignes de la page. */
  rows: readonly TRow[];
  /** Colonnes visibles. */
  columns: readonly IDataTableColumn<TRow>[];
  /** Identifiant d'une ligne. */
  getRowId: (row: TRow) => string | number;
  /** Lignes sélectionnées, ou `undefined` sans sélection. */
  selected?: ReadonlySet<string | number> | undefined;
  /** Coche ou décoche une ligne. */
  onToggleRow?: ((id: string | number) => void) | undefined;
  /** Clic (ou Entrée) sur une ligne. */
  onRowClick?: ((row: TRow) => void) | undefined;
  /** Actions d'une ligne. */
  rowActions?: ((row: TRow) => ReactNode) | undefined;
  /** Rayures une ligne sur deux. */
  striped: boolean;
  /** Réglages d'affichage. */
  layout: ITableLayout;
}

/**
 * Contenu d'une cellule : rendu de la colonne, sinon la valeur en texte (« — » si absente).
 *
 * @typeParam TRow - Type d'une ligne.
 * @param column - Colonne.
 * @param row - Ligne.
 * @returns Le contenu.
 */
function cellContent<TRow>(column: IDataTableColumn<TRow>, row: TRow): ReactNode {
  if (column.render) return column.render(row);
  return cellText(cellValue(column, row)) || "—";
}

/**
 * Gestionnaires d'une ligne cliquable (souris et touche Entrée).
 *
 * @typeParam TRow - Type d'une ligne.
 * @param row - Ligne.
 * @param onRowClick - Action de la ligne.
 * @returns Les props de la ligne, vides si elle n'est pas cliquable.
 */
function clickableRow<TRow>(row: TRow, onRowClick: ((row: TRow) => void) | undefined): object {
  if (!onRowClick) return {};
  return {
    tabIndex: 0,
    onClick: () => {
      onRowClick(row);
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === "Enter") onRowClick(row);
    },
    sx: { cursor: "pointer" },
  };
}

/**
 * Une ligne de données : case de sélection, cellules et actions.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Ligne et props du corps.
 * @returns La ligne.
 */
function DataRow<TRow>(props: IDataTableBodyProps<TRow> & { row: TRow }): ReactElement {
  const { row, columns, layout } = props;
  const id = props.getRowId(row);
  const isSelected = props.selected?.has(id) ?? false;
  const stop = (event: { stopPropagation: () => void }): void => {
    event.stopPropagation();
  };
  return (
    <TableRow
      hover={layout.highlight === "row" || layout.highlight === "both"}
      selected={isSelected}
      {...clickableRow(row, props.onRowClick)}
    >
      {props.selected ? (
        <TableCell padding="checkbox" onClick={stop}>
          <Checkbox
            checked={isSelected}
            onChange={() => props.onToggleRow?.(id)}
            slotProps={{ input: { "aria-label": `Sélectionner la ligne ${String(id)}` } }}
          />
        </TableCell>
      ) : null}
      {columns.map((column) => (
        <TableCell
          key={column.field}
          align={column.align}
          sx={cellSx(column, layout, false)}
          {...hoverHandlers(column.field, layout)}
        >
          {cellContent(column, row)}
        </TableCell>
      ))}
      {props.rowActions ? (
        <TableCell align="right" onClick={stop}>
          {props.rowActions(row)}
        </TableCell>
      ) : null}
    </TableRow>
  );
}

/**
 * Corps du tableau : lignes avec mise en évidence au survol, rayures, sélection, ligne
 * cliquable (souris et clavier) et actions.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Voir {@link IDataTableBodyProps}.
 * @returns Le corps.
 * @internal
 */
export function DataTableBody<TRow>(props: IDataTableBodyProps<TRow>): ReactElement {
  return (
    <TableBody
      sx={props.striped ? { "& tr:nth-of-type(even)": { bgcolor: "action.hover" } } : undefined}
    >
      {props.rows.map((row) => (
        <DataRow key={props.getRowId(row)} {...props} row={row} />
      ))}
    </TableBody>
  );
}
