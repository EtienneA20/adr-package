import type { ShapeCommand } from "../../command";

/**
 * Entrée de l'historique : un geste de l'utilisateur (un clic, un glisser complet), formé
 * d'une ou plusieurs commandes annulées ensemble.
 *
 * @example
 * ```ts
 * const entry: IHistoryEntry = {
 *   commands: [rename],
 *   inverses: [applyCommand(document, rename).inverse],
 *   label: "Renommer la pièce",
 * };
 * ```
 * @since 0.1.0
 */
export interface IHistoryEntry {
  /** Commandes appliquées, dans l'ordre (rejouées par `redo`). */
  readonly commands: readonly ShapeCommand[];
  /** Commandes inverses, dans l'ordre d'annulation (appliquées par `undo`). */
  readonly inverses: readonly ShapeCommand[];
  /**
   * Groupe encore ouvert : la prochaine commande du même groupe rejoint cette entrée. Seule
   * l'entrée la plus récente peut le porter (voir `closeGroup`).
   */
  readonly group?: string;
  /** Libellé affichable (« Déplacer l'ancre »). */
  readonly label?: string;
}

/**
 * Historique annuler / refaire, immuable et sérialisable (`stableStringify`) : une
 * application peut le sauvegarder avec un brouillon.
 *
 * @example
 * ```ts
 * const history: IHistory = createHistory({ limit: 50 });
 * history.past.length; // 0
 * ```
 * @since 0.1.0
 */
export interface IHistory {
  /** Entrées annulables, de la plus ancienne à la plus récente. */
  readonly past: readonly IHistoryEntry[];
  /** Entrées rétablissables, de la prochaine à rétablir à la plus lointaine. */
  readonly future: readonly IHistoryEntry[];
  /** Nombre maximal d'entrées gardées dans `past` (les plus anciennes sont oubliées). */
  readonly limit: number;
}
