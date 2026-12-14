/**
 * Options de `execute`.
 *
 * @example
 * ```ts
 * // Chaque mouvement d'un glisser rejoint la même entrée.
 * state = execute(state, move, { group: dragId, label: "Déplacer l'ancre" });
 * ```
 * @since 0.1.0
 */
export interface IExecuteOptions {
  /**
   * Regroupe la commande avec l'entrée la plus récente si elle porte le même groupe encore
   * ouvert (un glisser = une entrée). Dans un groupe, les commandes successives de même type
   * et même cible fusionnent (seule la dernière est gardée, avec le premier inverse) pour
   * qu'un long glisser reste léger ; de même pour des lots qui visent les mêmes cibles.
   */
  readonly group?: string;
  /** Libellé affichable de l'entrée (celui de la première commande du groupe est gardé). */
  readonly label?: string;
}
