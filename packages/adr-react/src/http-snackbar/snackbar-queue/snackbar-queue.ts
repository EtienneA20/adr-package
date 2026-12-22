import type { SnackbarSeverity } from "../use-snackbar";

/**
 * Message affiché ou en train de se fermer.
 *
 * @internal
 */
export interface ISnackbarItem {
  /** Identifiant croissant. */
  id: number;
  /** Texte. */
  message: string;
  /** Réussite ou échec. */
  severity: SnackbarSeverity;
  /** `false` pendant l'animation de fermeture. */
  open: boolean;
}

/**
 * Ferme un message (il est retiré à la fin de son animation).
 *
 * @param items - Messages.
 * @param id - Message à fermer.
 * @returns Les messages.
 * @internal
 */
export function closeItem(items: readonly ISnackbarItem[], id: number): ISnackbarItem[] {
  return items.map((item) => (item.id === id ? { ...item, open: false } : item));
}

/**
 * Ajoute un message et ferme ceux qui dépassent la limite : d'abord la réussite la plus ancienne,
 * et un échec seulement s'il ne reste que des échecs, pour qu'une réussite n'en cache jamais un.
 *
 * @param items - Messages déjà présents.
 * @param item - Nouveau message.
 * @param max - Nombre de messages visibles en même temps.
 * @returns Les messages.
 * @internal
 */
export function pushItem(
  items: readonly ISnackbarItem[],
  item: ISnackbarItem,
  max: number,
): ISnackbarItem[] {
  let next = [...items, item];
  let visible = next.filter((entry) => entry.open);
  while (visible.length > max) {
    const evicted = visible.find((entry) => entry.severity === "success") ?? visible[0];
    if (!evicted) break;
    next = closeItem(next, evicted.id);
    visible = visible.filter((entry) => entry !== evicted);
  }
  return next;
}
