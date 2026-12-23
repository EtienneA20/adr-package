import { Box, LinearProgress, Paper, Table, TableContainer } from "@mui/material";
import type { ReactElement } from "react";

import { ApiErrorAlert } from "../../content-display";
import { TableContent } from "../data-table-content";
import { useDataTableModel } from "../data-table-model";
import type { IDataTableProps, IDataTableQuery } from "../data-table-types";
import { DataTableHead } from "../table-head";
import { DataTablePagination } from "../table-pagination";
import { DataTableToolbar } from "../table-toolbar";
import { useElasticScroll } from "../use-elastic-scroll";

/**
 * Tableau de données relié au contrat de liste d'`@etiennea20/adr-misc/contract`, construit sur
 * la `Table` de MUI : tri simple ou multiple (Maj + clic, `aria-sort`), pagination à partir d'une
 * `IPage` (total facultatif), recherche globale `q`, panneau de filtres généré depuis les champs
 * du contrat, colonnes masquables, densité, sélection de lignes, ligne cliquable, actions,
 * export CSV, en-tête fixe, première colonne fixée, et mise en évidence au survol de la ligne,
 * de la colonne ou des deux.
 *
 * Deux modes : **serveur** (`page`, `query` et `onQueryChange`, la requête pouvant venir des
 * paramètres d'URL de TanStack Router) ou **local** (`rows` : tri, recherche, filtre et
 * pagination en mémoire). Les états de chargement, d'erreur (format d'erreur d'API) et vide sont
 * intégrés.
 *
 * Les lignes se dévoilent une seule fois, au premier affichage, et la fin du défilement à la
 * molette est élastique (sauf si l'utilisateur réduit les animations).
 *
 * @typeParam TRow - Type d'une ligne.
 * @typeParam TQuery - Requête de liste contrôlée.
 * @param props - Voir `IDataTableProps`.
 * @returns Le tableau.
 * @example
 * ```tsx
 * const search = Route.useSearch();
 * const navigate = Route.useNavigate();
 * const { data, isFetching, error } = useQuery(booksQuery(search));
 * <DataTable
 *   label="Livres"
 *   columns={columns}
 *   definition={bookListQuery}
 *   page={data}
 *   query={search}
 *   onQueryChange={(next) => void navigate({ search: next })}
 *   loading={isFetching}
 *   error={error}
 * />
 * ```
 * @since 0.3.0
 */
export function DataTable<TRow, TQuery extends IDataTableQuery = IDataTableQuery>(
  props: IDataTableProps<TRow, TQuery>,
): ReactElement {
  const model = useDataTableModel(props as unknown as IDataTableProps<TRow>);
  const elasticRef = useElasticScroll();
  return (
    <Paper variant="outlined" sx={props.sx}>
      {model.toolbar ? <DataTableToolbar {...model.toolbar} /> : null}
      {props.error ? (
        <Box sx={{ px: 1.5, pb: 1.5 }}>
          <ApiErrorAlert error={props.error} onRetry={props.onRetry} />
        </Box>
      ) : null}
      <Box sx={{ height: 4 }}>
        {model.refreshing ? <LinearProgress aria-label="Chargement" /> : null}
      </Box>
      <TableContainer ref={elasticRef} sx={{ maxHeight: props.maxHeight }}>
        <Table
          stickyHeader
          size={model.compact ? "small" : "medium"}
          aria-label={props.label}
          aria-busy={props.loading === true}
        >
          <DataTableHead {...model.head} />
          <TableContent {...model.content} />
        </Table>
      </TableContainer>
      <DataTablePagination {...model.pagination} />
    </Paper>
  );
}
