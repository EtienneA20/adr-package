import { EShapeCommandType, type ShapeCommand } from "../../command";

/**
 * Réunit des commandes : aucune, la commande seule, ou un lot (une seule entrée d'historique).
 *
 * @param commands - Commandes, dans l'ordre d'application.
 * @returns `undefined`, la commande, ou un `BATCH`.
 * @internal
 */
export function batchOf(commands: readonly ShapeCommand[]): ShapeCommand | undefined {
  if (commands.length <= 1) return commands[0];
  return { type: EShapeCommandType.BATCH, commands };
}
