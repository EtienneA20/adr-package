import { type IPointerInput, type IViewport, screenToWorld } from "../../react";
import { vec2 } from "../../vector";

/**
 * Champs d'un `PointerEvent` (natif ou de React) utiles au contrôleur.
 *
 * @internal
 */
export interface IPointerEventLike {
  /** Abscisse dans la fenêtre. */
  readonly clientX: number;
  /** Ordonnée dans la fenêtre. */
  readonly clientY: number;
  /** Identifiant du pointeur. */
  readonly pointerId: number;
  /** Bouton. */
  readonly button: number;
  /** Maj. */
  readonly shiftKey: boolean;
  /** Alt. */
  readonly altKey: boolean;
  /** Ctrl. */
  readonly ctrlKey: boolean;
  /** Cmd. */
  readonly metaKey: boolean;
}

/**
 * Convertit un événement pointeur en `IPointerInput` : position relative à l'élément, puis
 * dans le document par la vue.
 *
 * @param event - Événement.
 * @param element - Élément du canevas.
 * @param viewport - Vue.
 * @returns L'entrée du contrôleur.
 * @internal
 */
export function canvasPointer(
  event: IPointerEventLike,
  element: HTMLElement,
  viewport: IViewport,
): IPointerInput {
  const rect = element.getBoundingClientRect();
  const screen = vec2(event.clientX - rect.left, event.clientY - rect.top);
  return {
    point: screenToWorld(viewport, screen),
    screen,
    pointerId: event.pointerId,
    button: event.button,
    shift: event.shiftKey,
    alt: event.altKey,
    mod: event.ctrlKey || event.metaKey,
  };
}
