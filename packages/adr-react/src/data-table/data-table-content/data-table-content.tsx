import { TableBody, TableCell, TableRow } from "@mui/material";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";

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

/** Temps laissé au balayage des premières lignes. */
const REVEAL_MS = 400;

/**
 * Suit le premier affichage de lignes : le balayage ne se rejoue ni au tri, ni au changement de
 * page, ni après une recherche sans résultat.
 *
 * @param hasRows - Des lignes sont affichées.
 * @returns `true` pendant le premier affichage.
 */
function useFirstReveal(hasRows: boolean): boolean {
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (!hasRows || revealed) return undefined;
    const timer = setTimeout(() => {
      setRevealed(true);
    }, REVEAL_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [hasRows, revealed]);
  return !revealed;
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
  props: Omit<IDataTableBodyProps<TRow>, "reveal"> & {
    loading: boolean;
    colSpan: number;
    emptyTitle: ReactNode;
    emptyDescription: ReactNode;
  },
): ReactElement {
  const hasRows = props.rows.length > 0;
  const reveal = useFirstReveal(hasRows);
  if (hasRows) return <DataTableBody {...props} reveal={reveal} />;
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
