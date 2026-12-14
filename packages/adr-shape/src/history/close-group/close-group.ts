import type { IHistory, IHistoryEntry } from "../history-entry";

/**
 * Termine le groupe ouvert : la prochaine commande ouvre une nouvelle entrée, même si elle
 * porte le même groupe. À appeler à la fin d'un geste (relâchement d'un glisser).
 *
 * @param history - Historique.
 * @returns L'historique au groupe fermé (le même objet s'il n'y en avait pas).
 * @example
 * ```ts
 * state = { ...state, history: closeGroup(state.history) };
 * ```
 * @since 0.1.0
 */
export function closeGroup(history: IHistory): IHistory {
  const top = history.past.at(-1);
  if (top?.group === undefined) return history;
  const closed: IHistoryEntry = {
    commands: top.commands,
    inverses: top.inverses,
    ...(top.label === undefined ? {} : { label: top.label }),
  };
  return { ...history, past: [...history.past.slice(0, -1), closed] };
}
