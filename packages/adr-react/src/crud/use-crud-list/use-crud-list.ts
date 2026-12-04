import { useCallback, useMemo, useState } from "react";

/**
 * Identifiant d'une entité.
 *
 * @example
 * ```ts
 * const id: CrudId = "b-42";
 * ```
 * @since 0.3.0
 */
export type CrudId = string | number;

/**
 * Options de {@link useCrudList}.
 *
 * @typeParam TItem - Entité de la liste.
 * @example
 * ```ts
 * const options: IUseCrudListOptions<IOrderLine> = { getId: (line) => line.sku };
 * ```
 * @since 0.3.0
 */
export interface IUseCrudListOptions<TItem> {
  /** Identifiant d'une entité. Par défaut : sa propriété `id`. */
  getId?: ((item: TItem) => CrudId) | undefined;
}

/**
 * Liste et commandes renvoyées par {@link useCrudList}.
 *
 * @typeParam TItem - Entité de la liste.
 * @example
 * ```ts
 * const lines: ICrudList<IOrderLine> = useCrudList<IOrderLine>([]);
 * ```
 * @since 0.3.0
 */
export interface ICrudList<TItem> {
  /** Entités, dans l'ordre. */
  items: readonly TItem[];
  /** Ajoute une entité à la fin (ou la remplace si son identifiant existe déjà). */
  add: (item: TItem) => void;
  /** Modifie une entité : champs à fusionner, ou fonction de l'entité. Sans effet si l'identifiant est inconnu. */
  update: (id: CrudId, change: Partial<TItem> | ((item: TItem) => TItem)) => void;
  /** Retire une entité (et de la sélection). */
  remove: (id: CrudId) => void;
  /** Remplace toute la liste (et retire de la sélection les identifiants disparus). */
  replace: (items: readonly TItem[]) => void;
  /** Entité d'un identifiant. */
  find: (id: CrudId) => TItem | undefined;
  /** Identifiants sélectionnés. */
  selectedIds: readonly CrudId[];
  /** Entités sélectionnées, dans l'ordre de la liste. */
  selectedItems: readonly TItem[];
  /** Une entité est-elle sélectionnée. */
  isSelected: (id: CrudId) => boolean;
  /** Ajoute ou retire une entité de la sélection. */
  toggleSelected: (id: CrudId) => void;
  /** Remplace la sélection (par exemple depuis un `DataTable`). */
  setSelectedIds: (ids: readonly CrudId[]) => void;
  /** Vide la sélection. */
  clearSelection: () => void;
}

/**
 * Identifiant par défaut : la propriété `id` de l'entité.
 *
 * @param item - Entité.
 * @returns Son identifiant.
 */
function defaultGetId(item: unknown): CrudId {
  return (item as { id: CrudId }).id;
}

/**
 * Applique une modification à une entité.
 *
 * @param item - Entité.
 * @param change - Champs à fusionner, ou fonction de l'entité.
 * @returns L'entité modifiée.
 */
function applyChange<TItem>(item: TItem, change: Partial<TItem> | ((item: TItem) => TItem)): TItem {
  return typeof change === "function" ? change(item) : { ...item, ...change };
}

/**
 * Sélection d'une liste, toujours limitée aux identifiants présents.
 *
 * @param ids - Identifiants des entités présentes.
 * @returns La sélection et ses commandes.
 */
function useSelection(
  ids: ReadonlySet<CrudId>,
): Pick<
  ICrudList<unknown>,
  "selectedIds" | "isSelected" | "toggleSelected" | "setSelectedIds" | "clearSelection"
> {
  const [selected, setSelected] = useState<readonly CrudId[]>([]);
  const selectedIds = useMemo(() => selected.filter((id) => ids.has(id)), [selected, ids]);
  const toggleSelected = useCallback((id: CrudId) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }, []);
  const clearSelection = useCallback(() => {
    setSelected([]);
  }, []);
  return {
    selectedIds,
    isSelected: (id) => selectedIds.includes(id),
    toggleSelected,
    setSelectedIds: setSelected,
    clearSelection,
  };
}

/**
 * Collection d'entités gardée en mémoire, avec ajout, modification, suppression et sélection
 * par identifiant, sans requête.
 *
 * À utiliser pour une liste éditée côté client avant d'être enregistrée d'un bloc (lignes d'une
 * commande, exemplaires d'un livre à créer) ou pour garder la sélection d'une liste affichée.
 * Pour les données du serveur, préférer `useHttpGetList` ou `useHttpCrud`.
 *
 * @typeParam TItem - Entité de la liste.
 * @param initialItems - Entités au premier rendu.
 * @param options - Voir {@link IUseCrudListOptions}.
 * @returns La liste et ses commandes.
 * @example
 * ```tsx
 * const lines = useCrudList<IOrderLine>([], { getId: (line) => line.sku });
 * lines.add({ sku: "GER-1885", title: "Germinal", quantity: 1 });
 * lines.update("GER-1885", { quantity: 2 });
 * ```
 * @since 0.3.0
 */
export function useCrudList<TItem>(
  initialItems: readonly TItem[] = [],
  options: IUseCrudListOptions<TItem> = {},
): ICrudList<TItem> {
  const getId = options.getId ?? defaultGetId;
  const [items, setItems] = useState<readonly TItem[]>(initialItems);
  const ids = useMemo(() => new Set(items.map((item) => getId(item))), [items, getId]);
  const selection = useSelection(ids);

  const add = (item: TItem): void => {
    setItems((current) => {
      const id = getId(item);
      const exists = current.some((value) => getId(value) === id);
      return exists
        ? current.map((value) => (getId(value) === id ? item : value))
        : [...current, item];
    });
  };
  const update: ICrudList<TItem>["update"] = (id, change) => {
    setItems((current) =>
      current.map((item) => (getId(item) === id ? applyChange(item, change) : item)),
    );
  };
  const remove = (id: CrudId): void => {
    setItems((current) => current.filter((item) => getId(item) !== id));
  };

  return {
    items,
    add,
    update,
    remove,
    replace: setItems,
    find: (id) => items.find((item) => getId(item) === id),
    selectedItems: items.filter((item) => selection.isSelected(getId(item))),
    ...selection,
  };
}
