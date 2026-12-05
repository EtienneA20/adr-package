import { TablePagination } from "@mui/material";
import type { ReactElement } from "react";

/**
 * Props de {@link DataTablePagination}.
 *
 * @internal
 */
export interface IDataTablePaginationProps {
  /** Page courante, à partir de 1. */
  page: number;
  /** Taille de page. */
  pageSize: number;
  /** Nombre total de lignes, ou `undefined` s'il n'est pas compté (`withTotal: false`). */
  total: number | undefined;
  /** Il existe une page suivante (utile sans total). */
  hasNextPage: boolean;
  /** Tailles de page proposées. */
  pageSizeOptions: readonly number[];
  /** Change de page (à partir de 1). */
  onPageChange: (page: number) => void;
  /** Change la taille de page. */
  onPageSizeChange: (pageSize: number) => void;
}

/** Noms accessibles des boutons de pagination. */
const BUTTON_LABELS = {
  first: "Première page",
  last: "Dernière page",
  next: "Page suivante",
  previous: "Page précédente",
} as const;

/**
 * Pagination en français à partir d'une page du contrat (`IPage`) : « 21–40 sur 1 240 », ou
 * « plus de 40 » quand le total n'est pas compté (le bouton suivant suit alors `hasNextPage`).
 *
 * @param props - Voir {@link IDataTablePaginationProps}.
 * @returns La pagination.
 * @internal
 */
export function DataTablePagination(props: IDataTablePaginationProps): ReactElement {
  const count = props.total ?? -1;
  return (
    <TablePagination
      component="div"
      page={props.page - 1}
      rowsPerPage={props.pageSize}
      count={count}
      rowsPerPageOptions={[...props.pageSizeOptions]}
      onPageChange={(_, page) => {
        props.onPageChange(page + 1);
      }}
      onRowsPerPageChange={(event) => {
        props.onPageSizeChange(Number(event.target.value));
      }}
      labelRowsPerPage="Lignes par page :"
      labelDisplayedRows={({ from, to, count: total }) =>
        `${String(from)}–${String(to)} sur ${total === -1 ? `plus de ${String(to)}` : total.toLocaleString("fr-FR")}`
      }
      getItemAriaLabel={(type) => BUTTON_LABELS[type]}
      slotProps={{ actions: { nextButton: { disabled: !props.hasNextPage } } }}
    />
  );
}
