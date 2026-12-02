import { TableBody, TableCell, TableRow } from "@mui/material";
import type { ReactElement, ReactNode } from "react";

import { EmptyState, LoadingState } from "../../content-display";
import { DataTableBody, type IDataTableBodyProps } from "../table-body";

/**
 * Identifiant par défaut d'une ligne : sa propriété `id`.
 *
 * @param row - Ligne.
 * @returns L'identifiant.
 * @internal
 */
export function defaultRowId(row: unknown): string | number {
  return (row as { id: string | number }).id;
}

/**
 * Corps du tableau, ou une ligne unique de chargement ou d'état vide.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du corps, chargement, état vide et nombre de colonnes.
 * @returns Le corps.
 * @internal
 */
export function TableContent<TRow>(
  props: IDataTableBodyProps<TRow> & {
    loading: boolean;
    colSpan: number;
    emptyTitle: ReactNode;
    emptyDescription: ReactNode;
  },
): ReactElement {
  if (props.rows.length > 0) return <DataTableBody {...props} />;
  return (
    <TableBody>
      <TableRow>
        <TableCell colSpan={props.colSpan} sx={{ border: 0 }}>
          {props.loading ? (
            <LoadingState variant="table" rows={5} />
          ) : (
            <EmptyState
              title={props.emptyTitle ?? "Aucun résultat"}
              description={props.emptyDescription}
              sx={{ border: 0 }}
            />
          )}
        </TableCell>
      </TableRow>
    </TableBody>
  );
}
