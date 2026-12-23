import { type RefObject, useCallback, useEffect, useState } from "react";

/**
 * Plein écran d'un élément.
 *
 * @internal
 */
export interface IUseFullscreenResult {
  /** L'élément occupe tout l'écran. */
  readonly fullscreen: boolean;
  /** Entre en plein écran ou en sort ; sans effet si le navigateur le refuse. */
  readonly toggle: () => Promise<void>;
}

/**
 * Plein écran d'un élément (API Fullscreen du navigateur ; Échap en sort).
 *
 * @param ref - Élément.
 * @param onChange - Annonce de l'entrée et de la sortie, quelle qu'en soit la cause.
 * @returns L'état et la bascule.
 * @internal
 */
export function useFullscreen(
  ref: RefObject<HTMLElement | null>,
  onChange: ((fullscreen: boolean) => void) | undefined,
): IUseFullscreenResult {
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = (): void => {
      const next = element.ownerDocument.fullscreenElement === element;
      setFullscreen(next);
      onChange?.(next);
    };
    element.addEventListener("fullscreenchange", update);
    return () => {
      element.removeEventListener("fullscreenchange", update);
    };
  }, [ref, onChange]);
  const toggle = useCallback(async () => {
    const element = ref.current;
    if (!element) return;
    const { ownerDocument } = element;
    try {
      if (ownerDocument.fullscreenElement === element) await ownerDocument.exitFullscreen();
      else await element.requestFullscreen();
    } catch {
      // Refusé (cadre sans autorisation, iPhone) : la visionneuse reste à sa place.
    }
  }, [ref]);
  return { fullscreen, toggle };
}
