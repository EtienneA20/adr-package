import { useCallback, useState } from "react";

import { EViewPreset } from "../../view-options";

/**
 * Vue demandée et numéro de la demande (une même vue peut être redemandée).
 *
 * @internal
 */
export interface IViewRequest {
  /** Vue, absente après une rotation libre. */
  readonly view: EViewPreset | undefined;
  /** Numéro de la demande. */
  readonly version: number;
}

/**
 * Suit la vue demandée : vue contrôlée, vue choisie par `setView`, rotation libre.
 *
 * @param view - Vue contrôlée.
 * @param defaultView - Vue initiale (défaut : trois quarts).
 * @param onViewChange - Annonce d'un changement.
 * @returns La demande en cours, le choix d'une vue et la rotation libre.
 * @internal
 */
export function useViewRequest(
  view: EViewPreset | undefined,
  defaultView: EViewPreset | undefined,
  onViewChange: ((view: EViewPreset | undefined) => void) | undefined,
): { request: IViewRequest; choose: (view: EViewPreset) => void; release: () => void } {
  const [request, setRequest] = useState<IViewRequest>({
    view: view ?? defaultView ?? EViewPreset.THREE_QUARTER,
    version: 0,
  });
  const [controlled, setControlled] = useState(view);
  // Nouvelle vue contrôlée : la demande suit (ajustement d'état pendant le rendu).
  if (view !== controlled) {
    setControlled(view);
    if (view !== undefined) setRequest({ view, version: request.version + 1 });
  }
  const choose = useCallback(
    (next: EViewPreset) => {
      setRequest((previous) => ({ view: next, version: previous.version + 1 }));
      onViewChange?.(next);
    },
    [onViewChange],
  );
  const release = useCallback(() => {
    if (request.view === undefined) return;
    setRequest((previous) => ({ view: undefined, version: previous.version }));
    onViewChange?.(undefined);
  }, [request.view, onViewChange]);
  return { request, choose, release };
}
