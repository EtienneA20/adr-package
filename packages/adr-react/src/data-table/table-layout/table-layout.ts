import type { SxProps, Theme } from "@mui/material/styles";

import type { DataTableDensity, DataTableHighlight, IDataTableColumn } from "../data-table-types";

/**
 * Réglages d'affichage partagés par l'en-tête et le corps du tableau.
 *
 * @internal
 */
export interface ITableLayout {
  /** Densité des lignes. */
  density: DataTableDensity;
  /** Mise en évidence au survol. */
  highlight: DataTableHighlight;
  /** Colonne survolée (mise en évidence de colonne), ou `null`. */
  hoverColumn: string | null;
  /** Change la colonne survolée. */
  setHoverColumn: (field: string | null) => void;
}

/** Espacement vertical des cellules selon la densité. */
const PADDING_Y: Readonly<Record<DataTableDensity, number>> = {
  compact: 0.5,
  standard: 1,
  comfortable: 2,
};

/**
 * Styles d'une cellule : densité, alignement, largeur, colonne fixée et mise en évidence de la
 * colonne survolée.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param column - Colonne de la cellule.
 * @param layout - Réglages d'affichage.
 * @param isHead - Cellule d'en-tête (fond opaque pour la colonne fixée).
 * @returns Les styles MUI.
 * @internal
 */
export function cellSx<TRow>(
  column: IDataTableColumn<TRow>,
  layout: ITableLayout,
  isHead: boolean,
): SxProps<Theme> {
  const columnHighlighted =
    (layout.highlight === "column" || layout.highlight === "both") &&
    layout.hoverColumn === column.field;
  return {
    py: PADDING_Y[layout.density],
    width: column.width,
    whiteSpace: "nowrap",
    ...(columnHighlighted ? { bgcolor: "action.selected" } : {}),
    ...(column.sticky
      ? {
          position: "sticky",
          left: 0,
          zIndex: isHead ? 3 : 1,
          bgcolor: columnHighlighted ? "action.selected" : "background.paper",
          borderRight: 1,
          borderRightColor: "divider",
        }
      : {}),
  };
}

/**
 * Gestionnaires de survol d'une cellule, pour la mise en évidence de sa colonne.
 *
 * @param field - Champ de la colonne.
 * @param layout - Réglages d'affichage.
 * @returns Les gestionnaires, vides si la colonne n'est pas mise en évidence.
 * @internal
 */
export function hoverHandlers(
  field: string,
  layout: ITableLayout,
): { onMouseEnter?: () => void; onMouseLeave?: () => void } {
  if (layout.highlight !== "column" && layout.highlight !== "both") return {};
  return {
    onMouseEnter: () => {
      layout.setHoverColumn(field);
    },
    onMouseLeave: () => {
      layout.setHoverColumn(null);
    },
  };
}
