import { applyCommand, type ShapeCommand } from "../../command";
import { closeGroup } from "../close-group";
import { compactionKey } from "../compaction-key";
import type { IEditorState } from "../editor-state";
import type { IExecuteOptions } from "../execute-options";
import type { IHistoryEntry } from "../history-entry";

/**
 * Ajoute une commande à l'entrée de son groupe ; si la dernière commande de l'entrée a la
 * même clé de fusion, elle est remplacée et son inverse (le premier) est gardé.
 *
 * @param entry - Entrée du groupe.
 * @param command - Commande appliquée.
 * @param inverse - Son inverse.
 * @returns L'entrée complétée.
 */
function mergeInto(
  entry: IHistoryEntry,
  command: ShapeCommand,
  inverse: ShapeCommand,
): IHistoryEntry {
  const last = entry.commands.at(-1);
  const key = compactionKey(command);
  if (last && key !== undefined && compactionKey(last) === key) {
    return { ...entry, commands: [...entry.commands.slice(0, -1), command] };
  }
  return {
    ...entry,
    commands: [...entry.commands, command],
    inverses: [inverse, ...entry.inverses],
  };
}

/**
 * Applique une commande au document de l'éditeur et l'enregistre dans l'historique.
 *
 * La commande rejoint l'entrée la plus récente si les deux portent le même groupe encore
 * ouvert (`IExecuteOptions.group`) ; sinon elle ouvre une entrée, ce qui ferme le groupe
 * précédent. Les entrées rétablissables sont oubliées et seules les `limit` plus récentes
 * restent annulables.
 *
 * @param state - État de l'éditeur.
 * @param command - Commande.
 * @param options - Groupe et libellé de l'entrée.
 * @returns Le nouvel état.
 * @throws {@link ShapeError} Toute erreur de `applyCommand` ; l'état n'est alors pas modifié.
 * @example
 * ```ts
 * state = execute(
 *   state,
 *   { type: EShapeCommandType.MOVE_ANCHOR, partId, anchorId, position },
 *   { group: dragId, label: "Déplacer l'ancre" },
 * );
 * ```
 * @since 0.1.0
 */
export function execute(
  state: IEditorState,
  command: ShapeCommand,
  options: IExecuteOptions = {},
): IEditorState {
  const { document, inverse } = applyCommand(state.document, command);
  const { group, label } = options;
  const { past, limit } = state.history;
  const top = past.at(-1);
  if (group !== undefined && top?.group === group) {
    const merged = [...past.slice(0, -1), mergeInto(top, command, inverse)];
    return { document, history: { past: merged, future: [], limit } };
  }
  const entry: IHistoryEntry = {
    commands: [command],
    inverses: [inverse],
    ...(group === undefined ? {} : { group }),
    ...(label === undefined ? {} : { label }),
  };
  const closed = closeGroup(state.history).past;
  return { document, history: { past: [...closed, entry].slice(-limit), future: [], limit } };
}
