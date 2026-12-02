import type { FilterNode, IPage, IResolvedField, ISortItem } from "@etiennea20/adr-misc/contract";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactNode } from "react";

/**
 * Colonne d'un {@link DataTable}.
 *
 * @typeParam TRow - Type d'une ligne.
 * @example
 * ```tsx
 * const columns: IDataTableColumn<IBook>[] = [
 *   { field: "title", header: "Titre", sticky: true },
 *   { field: "publishedAt", header: "Parution", render: (book) => <DateText value={book.publishedAt} /> },
 * ];
 * ```
 * @since 0.3.0
 */
export interface IDataTableColumn<TRow> {
  /** Nom du champ : clé de la ligne et nom public du champ dans le contrat de liste (tri, filtre). */
  field: string;
  /** Titre de la colonne (aussi utilisé dans le menu des colonnes et l'export CSV). */
  header: string;
  /** Contenu de la cellule. Par défaut : la valeur (`value`, ou la propriété `field` de la ligne). */
  render?: ((row: TRow) => ReactNode) | undefined;
  /** Valeur brute de la cellule, pour le tri et la recherche en mémoire et l'export CSV. */
  value?: ((row: TRow) => unknown) | undefined;
  /**
   * Colonne triable. Par défaut : selon le contrat de liste (`sort: true`) s'il est fourni,
   * sinon oui en mode local.
   */
  sortable?: boolean | undefined;
  /** Alignement du contenu (à droite pour les nombres et montants). Par défaut : `left`. */
  align?: "left" | "center" | "right" | undefined;
  /** Largeur de la colonne (`120`, `"20%"`). */
  width?: number | string | undefined;
  /** Colonne masquée au départ (réaffichable par le menu des colonnes). */
  hidden?: boolean | undefined;
  /** La colonne peut être masquée par l'utilisateur. Par défaut `true`. */
  hideable?: boolean | undefined;
  /** Colonne fixée à gauche pendant le défilement horizontal (première colonne seulement). */
  sticky?: boolean | undefined;
}

/**
 * Densité des lignes d'un {@link DataTable} : compacte, standard ou confortable.
 *
 * @example
 * ```ts
 * const density: DataTableDensity = "compact";
 * ```
 * @since 0.3.0
 */
export type DataTableDensity = "compact" | "standard" | "comfortable";

/**
 * Mise en évidence au survol d'un {@link DataTable} : ligne, colonne, les deux ou aucune.
 *
 * @example
 * ```ts
 * const highlight: DataTableHighlight = "both";
 * ```
 * @since 0.3.0
 */
export type DataTableHighlight = "row" | "column" | "both" | "none";

/**
 * Partie d'une requête de liste pilotée par un {@link DataTable} : tri, page, recherche et
 * filtre. Toute `IListQuery` d'un contrat (`defineListQuery`) en est une.
 *
 * @example
 * ```ts
 * const query: IDataTableQuery = { sort: [{ field: "title", direction: "asc" }], page: 1, pageSize: 20 };
 * ```
 * @since 0.3.0
 */
export interface IDataTableQuery {
  /** Tri, dans l'ordre de priorité. */
  sort: readonly ISortItem[];
  /** Page, à partir de 1. */
  page: number;
  /** Taille de page. */
  pageSize: number;
  /** Recherche globale (`q`). */
  q?: string | undefined;
  /** Arbre de filtre. */
  filter?: FilterNode | undefined;
}

/**
 * Ce qu'un {@link DataTable} lit d'un contrat de liste : capacités des champs (tri, filtre,
 * recherche) et limites. Toute `IListQueryDefinition` (`defineListQuery`) en est une.
 *
 * @example
 * ```tsx
 * <DataTable label="Livres" columns={columns} definition={bookListQuery} page={page} />
 * ```
 * @since 0.3.0
 */
export interface IDataTableDefinition {
  /** Champs résolus du contrat, par nom public. */
  readonly fields: Readonly<Record<string, IResolvedField>>;
  /** Limites du contrat : taille de page et nombre de critères de tri maximaux. */
  readonly limits: { readonly maxPageSize: number; readonly maxSortFields: number };
}

/**
 * Outils proposés dans la barre d'outils d'un {@link DataTable}.
 *
 * @example
 * ```ts
 * const toolbar: IDataTableToolbarOptions = { search: true, filters: true, export: false };
 * ```
 * @since 0.3.0
 */
export interface IDataTableToolbarOptions {
  /** Recherche globale (`q`). Par défaut : si le contrat a des champs `search`, ou en mode local. */
  search?: boolean | undefined;
  /** Panneau de filtres. Par défaut : si le contrat a des champs filtrables. */
  filters?: boolean | undefined;
  /** Menu des colonnes affichées. Par défaut `true`. */
  columns?: boolean | undefined;
  /** Menu de densité. Par défaut `true`. */
  density?: boolean | undefined;
  /** Export CSV des lignes affichées. Par défaut `false`. */
  export?: boolean | undefined;
}

/**
 * Props de {@link DataTable}.
 *
 * @typeParam TRow - Type d'une ligne.
 * @typeParam TQuery - Requête de liste contrôlée (`IListQuery` d'un contrat).
 * @example
 * ```tsx
 * const props: IDataTableProps<IBook> = { label: "Livres", columns, rows: books };
 * ```
 * @since 0.3.0
 */
export interface IDataTableProps<TRow, TQuery extends IDataTableQuery = IDataTableQuery> {
  /** Nom accessible du tableau (« Livres du catalogue »). */
  label: string;
  /** Colonnes, dans l'ordre d'affichage. */
  columns: readonly IDataTableColumn<TRow>[];
  /** Toutes les lignes (mode local : tri, recherche, filtre et pagination en mémoire). */
  rows?: readonly TRow[] | undefined;
  /** Page renvoyée par le serveur (mode serveur, `IPage` du contrat de liste). */
  page?: IPage<TRow> | undefined;
  /** Requête de liste contrôlée (mode serveur), par exemple les paramètres d'URL. */
  query?: TQuery | undefined;
  /** Reçoit la nouvelle requête (tri, page, recherche, filtre) : la page revient à 1 si besoin. */
  onQueryChange?: ((query: TQuery) => void) | undefined;
  /** Contrat de liste (`defineListQuery`) : colonnes triables, champs filtrables, limites. */
  definition?: IDataTableDefinition | undefined;
  /** Identifiant d'une ligne. Par défaut : sa propriété `id`. */
  getRowId?: ((row: TRow) => string | number) | undefined;
  /** Chargement en cours : barre de progression (ou squelette sans ligne). */
  loading?: boolean | undefined;
  /** Erreur du chargement, affichée au-dessus du tableau. */
  error?: unknown;
  /** Nouvel essai proposé avec l'erreur. */
  onRetry?: (() => void) | undefined;
  /** Titre de l'état vide. Par défaut : « Aucun résultat ». */
  emptyTitle?: ReactNode;
  /** Explication ou action de l'état vide. */
  emptyDescription?: ReactNode;
  /** Lignes sélectionnées (active la colonne de sélection). */
  selectedIds?: readonly (string | number)[] | undefined;
  /** Reçoit la nouvelle sélection. */
  onSelectionChange?: ((ids: (string | number)[]) => void) | undefined;
  /** Clic ou Entrée sur une ligne (ouvrir la fiche). */
  onRowClick?: ((row: TRow) => void) | undefined;
  /** Actions d'une ligne (colonne « Actions » à droite). */
  rowActions?: ((row: TRow) => ReactNode) | undefined;
  /** Barre d'outils : `false` pour la masquer, ou le détail des outils. Par défaut : affichée. */
  toolbar?: boolean | IDataTableToolbarOptions | undefined;
  /** Densité initiale. Par défaut : `standard`. */
  defaultDensity?: DataTableDensity | undefined;
  /** Mise en évidence au survol : ligne, colonne, les deux, aucune. Par défaut : `row`. */
  highlight?: DataTableHighlight | undefined;
  /** Rayures une ligne sur deux. Par défaut `false` (conventions d'UI). */
  striped?: boolean | undefined;
  /** Hauteur maximale : le corps défile sous un en-tête fixe. */
  maxHeight?: number | string | undefined;
  /** Tailles de page proposées. Par défaut : 10, 20, 50, 100 (bornées par le contrat). */
  pageSizeOptions?: readonly number[] | undefined;
  /** Taille de page initiale en mode local. Par défaut 20. */
  defaultPageSize?: number | undefined;
  /** Nom du fichier exporté, sans extension. Par défaut : « export ». */
  exportFileName?: string | undefined;
  /** Styles MUI du cadre. */
  sx?: SxProps<Theme> | undefined;
}
