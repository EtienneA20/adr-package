import type { IShapeDocument } from "../../document";
import type { ShapeCommand } from "../shape-command";

/**
 * Résultat de `applyCommand` : le nouveau document et la commande qui l'annule exactement.
 *
 * @example
 * ```ts
 * const { document: next, inverse } = applyCommand(document, command);
 * applyCommand(next, inverse).document; // structurellement égal à document
 * ```
 * @since 0.1.0
 */
export interface ICommandResult {
  /** Document modifié. */
  readonly document: IShapeDocument;
  /** Commande qui, appliquée à `document`, rend le document d'origine. */
  readonly inverse: ShapeCommand;
}
