import { type RefObject, useEffect, useState } from "react";

/** Durée d'affichage de l'indication (ms). */
const HINT_DURATION = 1800;

/**
 * Moment où un canevas prend la molette et le doigt : après un clic (la page défile au-dessus
 * de lui jusque-là), ou toujours.
 *
 * @internal
 */
export type CanvasActivation = "click" | "always";

/**
 * État d'activation d'un canevas.
 *
 * @internal
 */
export interface IUseCanvasActivationResult {
  /** Le canevas prend la molette et les gestes à un doigt. */
  readonly active: boolean;
  /** L'indication est à montrer : la page vient de défiler au-dessus du canevas inactif. */
  readonly hinted: boolean;
}

/**
 * Écoute des événements d'un élément, et renvoie la fonction qui arrête.
 *
 * @param target - Élément ou document.
 * @param listeners - Écouteur de chaque événement.
 * @returns La fonction d'arrêt.
 */
function listen(
  target: EventTarget,
  listeners: Readonly<Record<string, (event: PointerEvent) => void>>,
): () => void {
  const entries = Object.entries(listeners) as [string, EventListener][];
  for (const [type, listener] of entries)
    target.addEventListener(type, listener, { passive: true });
  return () => {
    for (const [type, listener] of entries) target.removeEventListener(type, listener);
  };
}

/**
 * Active un canevas par un clic ou un appui, et le désactive quand la souris en sort ou qu'un
 * doigt se pose ailleurs. Un canevas qui prendrait toujours la molette et le doigt piégerait le
 * défilement de la page, surtout sur un téléphone où il couvre presque tout l'écran.
 *
 * Un doigt qui fait défiler la page déclenche `pointercancel`, jamais `pointerup` : seul un
 * appui franc active donc le canevas.
 *
 * @param ref - Élément du canevas.
 * @param mode - Après un clic, ou toujours.
 * @returns L'état d'activation.
 * @internal
 */
export function useCanvasActivation(
  ref: RefObject<HTMLElement | null>,
  mode: CanvasActivation,
): IUseCanvasActivationResult {
  const [clicked, setClicked] = useState(false);
  const [hinted, setHinted] = useState(false);
  const active = clicked || mode === "always";
  useEffect(() => {
    const element = ref.current;
    if (!element || mode === "always") return undefined;
    const set = (value: boolean) => (event: PointerEvent) => {
      if (event.pointerType !== "touch") setClicked(value);
    };
    const stopInside = listen(element, {
      pointerdown: set(true),
      pointerleave: set(false),
      pointerup: () => {
        setClicked(true);
      },
    });
    const stopOutside = listen(element.ownerDocument, {
      pointerdown: (event) => {
        if (!element.contains(event.target as Node)) setClicked(false);
      },
    });
    return () => {
      stopInside();
      stopOutside();
    };
  }, [ref, mode]);
  useEffect(() => {
    const element = ref.current;
    if (!element || active) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hint = (): void => {
      setHinted(true);
      clearTimeout(timer);
      timer = setTimeout(() => {
        setHinted(false);
      }, HINT_DURATION);
    };
    const stop = listen(element, { wheel: hint, pointercancel: hint });
    return () => {
      clearTimeout(timer);
      setHinted(false);
      stop();
    };
  }, [ref, active]);
  return { active, hinted };
}
