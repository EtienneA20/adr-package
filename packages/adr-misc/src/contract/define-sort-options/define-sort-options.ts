import type { FieldDefinitions, SortableField } from "../field-definition";
import type { IListQueryDefinition, ISortItem } from "../list-query";

/**
 * Option de tri proposée à l'utilisateur : un libellé et les critères de tri qu'elle applique.
 *
 * @typeParam F - Noms des champs triables.
 * @example
 * ```ts
 * const newest: ISortOption<"createdAt"> = {
 *   label: "Plus récents",
 *   sort: [{ field: "createdAt", direction: "desc" }],
 * };
 * ```
 * @since 0.6.0
 */
export interface ISortOption<F extends string = string> {
  /** Libellé affiché dans la liste des tris. */
  readonly label: string;
  /** Critères de tri appliqués, dans l'ordre de priorité. */
  readonly sort: readonly ISortItem<F>[];
}

/**
 * Options de tri produites par {@link defineSortOptions}.
 *
 * @typeParam TKey - Clés des options.
 * @typeParam F - Noms des champs triables.
 * @example
 * ```ts
 * const sorts: ISortOptions<"newest" | "title", "createdAt" | "title"> = BOOK_SORTS;
 * sorts.sortOf("title"); // [{ field: "title", direction: "asc" }]
 * ```
 * @since 0.6.0
 */
export interface ISortOptions<TKey extends string, F extends string = string> {
  /** Clés des options, dans l'ordre de déclaration. */
  readonly keys: readonly TKey[];
  /**
   * Options `{ value, label }` dans l'ordre de déclaration, prêtes pour un champ de choix
   * (`RHFSelectField` d'adr-react).
   */
  readonly options: readonly { readonly value: TKey; readonly label: string }[];
  /**
   * Critères de tri d'une option, à placer dans la requête de liste (`sort`).
   *
   * @param key - Clé de l'option.
   * @returns Une copie de ses critères de tri.
   */
  sortOf(key: TKey): ISortItem<F>[];
  /**
   * Libellé d'une option.
   *
   * @param key - Clé de l'option.
   * @returns Son libellé.
   */
  labelOf(key: TKey): string;
  /**
   * Option qui applique exactement ces critères de tri (mêmes champs, mêmes sens, même ordre).
   *
   * @param sort - Critères de tri, par exemple ceux de la requête lue dans l'URL.
   * @returns La clé de l'option, ou `undefined` si aucune ne correspond.
   */
  keyOf(sort: readonly ISortItem[]): TKey | undefined;
}

function sameSort(left: readonly ISortItem[], right: readonly ISortItem[]): boolean {
  return (
    left.length === right.length &&
    left.every(
      (item, index) =>
        item.field === right[index]?.field && item.direction === right[index].direction,
    )
  );
}

function assertSort(
  key: string,
  sort: readonly ISortItem[],
  definition: IListQueryDefinition,
): void {
  const fields = sort.map((item) => item.field);
  const valid =
    sort.length > 0 &&
    sort.length <= definition.limits.maxSortFields &&
    new Set(fields).size === fields.length &&
    fields.every((field) => definition.fields[field]?.sortable === true);
  if (!valid) {
    throw new RangeError(
      `Option de tri « ${key} » invalide : de 1 à ${String(definition.limits.maxSortFields)} champs triables distincts attendus.`,
    );
  }
}

/**
 * Déclare les tris proposés à l'utilisateur pour une liste du contrat (`defineListQuery`) : à
 * chaque clé (« plus récents », « titre »…) son libellé et ses critères de tri.
 *
 * À utiliser quand l'interface propose une liste de tris nommés plutôt que des colonnes
 * triables : la même déclaration fournit les options du champ de choix (`options`), la valeur
 * à placer dans la requête (`sortOf`) et l'option qui correspond à une requête lue dans l'URL
 * (`keyOf`). Les champs sont vérifiés à la compilation et à l'exécution contre le contrat.
 *
 * @typeParam T - Définitions des champs du contrat.
 * @typeParam TKey - Clés des options.
 * @param definition - Contrat de liste partagé avec le back.
 * @param options - Libellé et critères de tri de chaque option, dans l'ordre d'affichage.
 * @returns Les clés, les options et les fonctions `sortOf`, `labelOf` et `keyOf`.
 * @throws {@link RangeError} Si aucune option n'est fournie, ou si une option n'a aucun critère,
 * en a plus que `maxSortFields`, répète un champ ou trie un champ non triable.
 * @example
 * ```ts
 * export const BOOK_SORTS = defineSortOptions(bookListQuery, {
 *   newest: { label: "Plus récents", sort: [{ field: "createdAt", direction: "desc" }] },
 *   title: { label: "Titre", sort: [{ field: "title", direction: "asc" }] },
 * });
 *
 * BOOK_SORTS.options; // [{ value: "newest", label: "Plus récents" }, …]
 * const query = { ...filters, sort: BOOK_SORTS.sortOf(values.sort) };
 * ```
 * @since 0.6.0
 */
export function defineSortOptions<T extends FieldDefinitions, TKey extends string>(
  definition: IListQueryDefinition<T>,
  options: Readonly<Record<TKey, ISortOption<SortableField<T>>>>,
): ISortOptions<TKey, SortableField<T>> {
  const entries = Object.entries(options) as [TKey, ISortOption<SortableField<T>>][];
  if (entries.length === 0) {
    throw new RangeError("Au moins une option de tri est attendue.");
  }
  for (const [key, option] of entries) {
    assertSort(key, option.sort, definition as unknown as IListQueryDefinition);
  }
  return Object.freeze({
    keys: Object.freeze(entries.map(([key]) => key)),
    options: Object.freeze(
      entries.map(([value, option]) => Object.freeze({ value, label: option.label })),
    ),
    sortOf: (key: TKey) => options[key].sort.map((item) => ({ ...item })),
    labelOf: (key: TKey) => options[key].label,
    keyOf: (sort: readonly ISortItem[]) =>
      entries.find(([, option]) => sameSort(option.sort, sort))?.[0],
  });
}
