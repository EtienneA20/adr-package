import type { IShapeDocument } from "../../document";
import type { ICommandResult } from "../command-result";
import type { EShapeCommandType } from "../command-type";
import type { ShapeCommand } from "../shape-command";

/**
 * Fonctions d'application, une par type de commande : la table typée garantit qu'aucun type
 * n'est oublié et que chaque fonction reçoit la bonne forme de commande.
 *
 * @internal
 */
export type CommandHandlers = {
  readonly [K in EShapeCommandType]: (
    document: IShapeDocument,
    command: Extract<ShapeCommand, { readonly type: K }>,
  ) => ICommandResult;
};
