import type { IPointerInput } from "../pointer-input";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Geste en cours, entre l'appui et le relâchement du pointeur.
 *
 * @internal
 */
export interface IGesture {
  /** Le pointeur bouge. */
  readonly move: (input: IPointerInput) => void;
  /** Le pointeur est relâché : le geste se termine. */
  readonly up: (input: IPointerInput) => void;
  /** Le geste est interrompu (second pointeur, `pointercancel`) : ses effets sont annulés. */
  readonly cancel: () => void;
}

/**
 * Contexte d'un geste, fixé à l'appui.
 *
 * @internal
 */
export interface IGestureContext {
  /** Store de l'éditeur. */
  readonly store: IShapeEditorStore;
  /** Appui qui démarre le geste. */
  readonly start: IPointerInput;
  /** Tolérance d'atteinte dans le document (mm) : rayon en pixels divisé par le zoom. */
  readonly tolerance: number;
  /** Groupe d'historique du geste : tout ce qu'il exécute forme une seule entrée. */
  readonly group: string;
}

/**
 * Démarre le geste d'un outil à l'appui ; `undefined` si l'appui ne démarre rien (clic
 * immédiat, ou rien sous le pointeur).
 *
 * @internal
 */
export type GestureFactory = (context: IGestureContext) => IGesture | undefined;

/** Distance (pixels) au-delà de laquelle un appui devient un glisser. */
export const DRAG_THRESHOLD = 3;
