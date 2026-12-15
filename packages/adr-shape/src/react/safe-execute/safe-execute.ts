import type { ShapeCommand } from "../../command";
import { ShapeError } from "../../errors";
import type { IExecuteOptions } from "../../history";
import { fillTemplate } from "../locale-message";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Exécute une commande issue d'un geste ou d'un raccourci sans laisser une `ShapeError`
 * remonter jusqu'au gestionnaire d'événement : un refus (ancre impossible à retirer, pièce
 * verrouillée…) est annoncé dans la région `aria-live`, et l'état reste inchangé.
 *
 * @param store - Store de l'éditeur.
 * @param command - Commande, ou `undefined` si le geste ne change rien (« Rien à faire »).
 * @param options - Groupe et libellé de l'entrée d'historique.
 * @returns Vrai si la commande a été appliquée.
 * @throws Toute erreur qui n'est pas une `ShapeError` (défaut de programmation).
 * @internal
 */
export function safeExecute(
  store: IShapeEditorStore,
  command: ShapeCommand | undefined,
  options?: IExecuteOptions,
): boolean {
  if (!command) {
    store.announce(store.locale.announce.nothing);
    return false;
  }
  try {
    store.execute(command, options);
    return true;
  } catch (error) {
    if (!(error instanceof ShapeError)) throw error;
    store.announce(fillTemplate(store.locale.announce.error, { message: error.message }));
    return false;
  }
}
