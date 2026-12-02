import { downloadCsv } from "../csv-export";
import { defaultRowId } from "../data-table-content";
import type {
  IDataTableColumn,
  IDataTableProps,
  IDataTableToolbarOptions,
} from "../data-table-types";
import type { IDataTableBodyProps } from "../table-body";
import type { IDataTableHeadProps } from "../table-head";
import type { ITableLayout } from "../table-layout";
import type { IDataTablePaginationProps } from "../table-pagination";
import { useTableQuery } from "../table-query";
import type { IDataTableToolbarProps } from "../table-toolbar";
import { countConditions, pageView, sortableFields, useDisplayState } from "../use-data-table";

/** Props du tableau sans le type précis de la requête (usage interne). */
type LooseProps<TRow> = IDataTableProps<TRow>;

/** Limites par défaut sans contrat de liste. */
const DEFAULT_LIMITS = { maxPageSize: Number.POSITIVE_INFINITY, maxSortFields: 3 } as const;

/** Sélection des lignes pour le corps et l'en-tête. */
type Selection<TRow> = Pick<IDataTableBodyProps<TRow>, "selected" | "onToggleRow"> &
  Pick<IDataTableHeadProps<TRow>, "selectAll">;

/**
 * Sélection des lignes : ensemble sélectionné, bascule d'une ligne et case « toute la page ».
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @param pageIds - Identifiants des lignes de la page.
 * @returns Les props de sélection (vides sans sélection).
 */
function selectionOf<TRow>(
  props: LooseProps<TRow>,
  pageIds: readonly (string | number)[],
): Selection<TRow> {
  const { selectedIds, onSelectionChange } = props;
  if (!selectedIds || !onSelectionChange) return {};
  const selected = new Set(selectedIds);
  const count = pageIds.filter((id) => selected.has(id)).length;
  const all = pageIds.length > 0 && count === pageIds.length;
  return {
    selected,
    onToggleRow: (id) => {
      onSelectionChange(
        selected.has(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
      );
    },
    selectAll: {
      checked: all,
      indeterminate: count > 0 && !all,
      onToggle: () => {
        const others = selectedIds.filter((id) => !pageIds.includes(id));
        onSelectionChange(all ? others : [...others, ...pageIds]);
      },
    },
  };
}

/**
 * État du tableau : requête, affichage, lignes de la page, sélection et réglages d'affichage.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @returns L'état.
 */
function useTableState<TRow>(props: LooseProps<TRow>) {
  const { query, update } = useTableQuery(
    props.query,
    props.onQueryChange,
    props.defaultPageSize ?? 20,
  );
  const display = useDisplayState(props.columns, props.defaultDensity ?? "standard");
  const visible = props.columns.filter((column) => !display.hidden.has(column.field));
  const view = pageView(props, props.columns, query);
  const getRowId = props.getRowId ?? defaultRowId;
  const selection = selectionOf(props, view.rows.map(getRowId));
  const layout: ITableLayout = {
    density: display.density,
    highlight: props.highlight ?? "row",
    hoverColumn: display.hoverColumn,
    setHoverColumn: display.setHoverColumn,
  };
  return { query, update, display, visible, view, getRowId, selection, layout };
}

/** État du tableau (voir `useTableState`). */
type TableState<TRow> = ReturnType<typeof useTableState<TRow>>;

/**
 * Recherche globale : proposée si le contrat a des champs `search` (ou en mode local).
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @param options - Outils demandés.
 * @param state - État du tableau.
 * @returns L'outil, ou `undefined`.
 */
function searchTool<TRow>(
  props: LooseProps<TRow>,
  options: IDataTableToolbarOptions,
  state: TableState<TRow>,
): IDataTableToolbarProps["search"] {
  const { definition } = props;
  const enabled =
    options.search ??
    (definition ? Object.values(definition.fields).some((field) => field.searchable) : true);
  if (!enabled) return undefined;
  return {
    value: state.query.q ?? "",
    label: "Rechercher",
    onChange: (q) => {
      state.update({ q: q === "" ? undefined : q });
    },
  };
}

/**
 * Filtres : proposés si le contrat a des champs filtrables.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @param options - Outils demandés.
 * @param state - État du tableau.
 * @returns L'outil, ou `undefined`.
 */
function filterTool<TRow>(
  props: LooseProps<TRow>,
  options: IDataTableToolbarOptions,
  state: TableState<TRow>,
): IDataTableToolbarProps["filter"] {
  const fields = Object.values(props.definition?.fields ?? {}).filter(
    (field) => field.operators.length > 0,
  );
  if (!(options.filters ?? fields.length > 0)) return undefined;
  return {
    fields,
    value: state.query.filter,
    count: countConditions(state.query.filter),
    onApply: (filter) => {
      state.update({ filter });
    },
  };
}

/**
 * Menu des colonnes, densité et export.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @param options - Outils demandés.
 * @param state - État du tableau.
 * @returns Les outils d'affichage.
 */
function displayTools<TRow>(
  props: LooseProps<TRow>,
  options: IDataTableToolbarOptions,
  state: TableState<TRow>,
): Pick<IDataTableToolbarProps, "columns" | "density" | "onExport"> {
  const { display } = state;
  const items = props.columns.map((column: IDataTableColumn<TRow>) => ({
    field: column.field,
    header: column.header,
    visible: !display.hidden.has(column.field),
    locked: column.hideable === false,
  }));
  return {
    columns: options.columns === false ? undefined : { items, onToggle: display.toggleColumn },
    density:
      options.density === false
        ? undefined
        : { value: display.density, onChange: display.setDensity },
    onExport:
      options.export === true
        ? () => {
            downloadCsv(props.exportFileName ?? "export", state.visible, state.view.rows);
          }
        : undefined,
  };
}

/**
 * Barre d'outils selon les options et le contrat (`undefined` : masquée).
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @param state - État du tableau.
 * @returns Les props de la barre d'outils.
 */
function toolbarOf<TRow>(
  props: LooseProps<TRow>,
  state: TableState<TRow>,
): IDataTableToolbarProps | undefined {
  if (props.toolbar === false) return undefined;
  const options = typeof props.toolbar === "object" ? props.toolbar : {};
  return {
    search: searchTool(props, options, state),
    filter: filterTool(props, options, state),
    ...displayTools(props, options, state),
  };
}

/**
 * Props de l'en-tête.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @param state - État du tableau.
 * @returns Les props de l'en-tête.
 */
function headOf<TRow>(props: LooseProps<TRow>, state: TableState<TRow>): IDataTableHeadProps<TRow> {
  return {
    columns: state.visible,
    sortable: sortableFields(props.columns, props.definition),
    sort: state.query.sort,
    maxSortFields: (props.definition?.limits ?? DEFAULT_LIMITS).maxSortFields,
    onSortChange: (sort) => {
      state.update({ sort });
    },
    selectAll: state.selection.selectAll,
    hasActions: props.rowActions !== undefined,
    layout: state.layout,
  };
}

/**
 * Props de la pagination.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @param state - État du tableau.
 * @returns Les props de la pagination.
 */
function paginationOf<TRow>(
  props: LooseProps<TRow>,
  state: TableState<TRow>,
): IDataTablePaginationProps {
  const { maxPageSize } = props.definition?.limits ?? DEFAULT_LIMITS;
  return {
    page: state.query.page,
    pageSize: state.query.pageSize,
    total: state.view.total,
    hasNextPage: state.view.hasNextPage,
    pageSizeOptions: (props.pageSizeOptions ?? [10, 20, 50, 100]).filter(
      (size) => size <= maxPageSize,
    ),
    onPageChange: (page) => {
      state.update({ page });
    },
    onPageSizeChange: (pageSize) => {
      state.update({ pageSize });
    },
  };
}

/**
 * Modèle d'affichage du tableau : barre d'outils et props de l'en-tête, du corps et de la
 * pagination.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param props - Props du tableau.
 * @returns Le modèle.
 * @internal
 */
export function useDataTableModel<TRow>(props: LooseProps<TRow>) {
  const state = useTableState(props);
  const { visible, selection, view } = state;
  return {
    toolbar: toolbarOf(props, state),
    head: headOf(props, state),
    content: {
      rows: view.rows,
      columns: visible,
      getRowId: state.getRowId,
      ...selection,
      onRowClick: props.onRowClick,
      rowActions: props.rowActions,
      striped: props.striped === true,
      layout: state.layout,
      loading: props.loading === true,
      colSpan:
        visible.length +
        Number(selection.selected !== undefined) +
        Number(props.rowActions !== undefined),
      emptyTitle: props.emptyTitle,
      emptyDescription: props.emptyDescription,
    },
    pagination: paginationOf(props, state),
    compact: state.display.density === "compact",
    refreshing: props.loading === true && view.rows.length > 0,
  };
}
