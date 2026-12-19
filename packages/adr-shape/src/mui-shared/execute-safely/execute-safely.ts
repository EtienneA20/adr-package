import { interpolate } from "@etiennea20/adr-misc";
import { useCallback } from "react";

import type { ShapeCommand } from "../../command";
import { ShapeError } from "../../errors";
import type { IExecuteOptions } from "../../history";
import { useShapeEditorStore } from "../../react";

/**
 * Lance une action d'édition et annonce son refus au lieu de le lever : un panneau ne doit pas
 * faire tomber l'interface quand la géométrie refuse une saisie (cote impossible, pièce
 * verrouillée). Le message passe par la région `aria-live` de l'éditeur, comme pour les gestes
 * du canevas. Une erreur qui n'est pas une `ShapeError` (un bogue) est relancée.
 *
 * @returns La fonction de garde : vrai si l'action s'est déroulée sans `ShapeError`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const guard = useGuardedAction();
 * guard(() => setValue(dimensionId, 120));
 * ```
 * @internal
 */
export function useGuardedAction(): (action: () => void) => boolean {
  const store = useShapeEditorStore();
  return useCallback(
    (action) => {
      try {
        action();
        return true;
      } catch (error) {
        if (!(error instanceof ShapeError)) throw error;
        store.announce(interpolate(store.locale.announce.error, { message: error.message }));
        return false;
      }
    },
    [store],
  );
}

/**
 * Exécute une commande sous la garde de {@link useGuardedAction} ; une commande absente (rien
 * à faire, comme déplacer une sélection vide) est annoncée.
 *
 * @returns La fonction d'exécution : vrai si la commande a été appliquée.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const run = useExecuteSafely();
 * run(moveSelectionCommand(document, selection, delta), { label: "Déplacer" });
 * ```
 * @internal
 */
export function useExecuteSafely(): (
  command: ShapeCommand | undefined,
  options?: IExecuteOptions,
) => boolean {
  const store = useShapeEditorStore();
  const guard = useGuardedAction();
  return useCallback(
    (command, options) => {
      if (command)
        return guard(() => {
          store.execute(command, options);
        });
      store.announce(store.locale.announce.nothing);
      return false;
    },
    [store, guard],
  );
}
