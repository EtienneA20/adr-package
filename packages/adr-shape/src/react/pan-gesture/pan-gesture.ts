import { vec2Sub } from "../../vector";
import type { IGesture, IGestureContext } from "../gesture";
import { panViewport } from "../viewport-actions";

/**
 * Défilement : la vue suit le pointeur (outil Main, ou bouton du milieu avec tout outil).
 *
 * @param context - Contexte du geste.
 * @returns Le geste.
 * @internal
 */
export function panGesture({ store, start }: IGestureContext): IGesture {
  let last = start.screen;
  return {
    move: (input) => {
      panViewport(store, vec2Sub(input.screen, last));
      last = input.screen;
    },
    up: () => undefined,
    cancel: () => undefined,
  };
}
