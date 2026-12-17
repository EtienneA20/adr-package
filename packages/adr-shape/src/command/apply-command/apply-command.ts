import type { IShapeDocument } from "../../document";
import { annotationHandlers } from "../annotation-commands";
import type { CommandHandlers } from "../command-handler";
import type { ICommandResult } from "../command-result";
import { EShapeCommandType } from "../command-type";
import { documentHandlers } from "../document-commands";
import { geometryHandlers } from "../geometry-commands";
import { markHandlers } from "../mark-commands";
import { materialHandlers } from "../material-commands";
import { partHandlers } from "../part-commands";
import type { ShapeCommand } from "../shape-command";

/** Table complète des commandes ; `BATCH` s'appuie sur `applyCommand` lui-même. */
const HANDLERS: CommandHandlers = {
  ...documentHandlers,
  ...partHandlers,
  ...geometryHandlers,
  ...markHandlers,
  ...annotationHandlers,
  ...materialHandlers,
  [EShapeCommandType.BATCH]: (document, { commands }) => {
    let current = document;
    const inverses: ShapeCommand[] = [];
    for (const command of commands) {
      const result = applyCommand(current, command);
      current = result.document;
      inverses.unshift(result.inverse);
    }
    return { document: current, inverse: { type: EShapeCommandType.BATCH, commands: inverses } };
  },
};

/**
 * Applique une commande à un document, sans le modifier, et calcule la commande inverse.
 *
 * L'inverse est exact : la valeur précédente quand l'opération est réversible, sinon un
 * instantané du contour (`SET_CONTOUR`) ou de la pièce (`RESTORE_PART`). Les insertions et
 * suppressions d'ancres reportent les points nommés et plages de bord de la pièce
 * (`remapLocation`). Chaque document
 * produit reste cohérent : une commande qui créerait un identifiant en double, un ancrage
 * impossible ou un cycle est refusée.
 *
 * @param document - Document.
 * @param command - Commande.
 * @returns Le nouveau document et la commande inverse.
 * @throws {@link ShapeError} `PART_NOT_FOUND`, `ANCHOR_NOT_FOUND`, `NAMED_POINT_NOT_FOUND`
 * (pièce, ancre ou repère absent, ou point d'ancrage retiré) ; `DUPLICATE_ID` (identifiant de
 * pièce ou d'ancre déjà utilisé) ; `INVALID_PLACEMENT` (cible absente, cycle, pièce ciblée
 * supprimée) ; `INVALID_PATH` (tracé ouvert, ancre de trop à retirer) ; `INVALID_PARAMETER`
 * (position d'insertion hors du segment) ; `INVALID_ARGUMENT` (index hors limites, grille ou
 * valeur invalide, plage de bord absente).
 * @example
 * ```ts
 * const { document: next, inverse } = applyCommand(document, {
 *   type: EShapeCommandType.MOVE_ANCHOR,
 *   partId: plate.id,
 *   anchorId: corner.id,
 *   position: vec2(0, 5),
 * });
 * ```
 * @since 0.1.0
 */
export function applyCommand(document: IShapeDocument, command: ShapeCommand): ICommandResult {
  const handler = HANDLERS[command.type] as (
    document: IShapeDocument,
    command: ShapeCommand,
  ) => ICommandResult;
  return handler(document, command);
}

/**
 * Applique une suite de commandes dans l'ordre (rejeu d'un journal). Rejouer le même journal
 * sur le même document donne toujours le même document.
 *
 * @param document - Document de départ.
 * @param commands - Commandes.
 * @returns Le document final.
 * @throws {@link ShapeError} Voir {@link applyCommand}.
 * @example
 * ```ts
 * const restored = applyCommands(createDocument(), journal);
 * ```
 * @since 0.1.0
 */
export function applyCommands(
  document: IShapeDocument,
  commands: readonly ShapeCommand[],
): IShapeDocument {
  return commands.reduce((current, command) => applyCommand(current, command).document, document);
}
