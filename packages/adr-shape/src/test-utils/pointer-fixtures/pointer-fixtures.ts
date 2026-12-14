import { type IVec2, vec2 } from "../../vector";

/**
 * Événement pointeur de test, de même forme que `IPointerInput` (`/react`, qui n'est pas
 * importé ici pour ne pas charger React dans les tests du cœur).
 */
export interface ITestPointerInput {
  /** Point du document (mm). */
  readonly point: IVec2;
  /** Position à l'écran (pixels). */
  readonly screen: IVec2;
  /** Identifiant du pointeur. */
  readonly pointerId: number;
  /** Bouton. */
  readonly button: number;
  /** Maj. */
  readonly shift: boolean;
  /** Alt. */
  readonly alt: boolean;
  /** Ctrl ou Cmd. */
  readonly mod: boolean;
}

/** Vue, de même forme que `IViewport` (`/react`). */
export interface ITestViewport {
  /** Zoom (pixels par mm). */
  readonly zoom: number;
  /** Position à l'écran de l'origine du document (pixels). */
  readonly offset: IVec2;
}

/**
 * Événement pointeur de test au point `point` du document, sa position à l'écran calculée
 * dans la vue comme `worldToScreen` (bouton principal, pointeur 1, sans modificateur).
 *
 * @param viewport - Vue courante (zoom en pixels par mm, origine du document à l'écran).
 * @param point - Point du document (mm).
 * @param changes - Champs à remplacer.
 * @returns L'événement.
 * @example
 * ```ts
 * controller.down(pointerAt(store.getState().viewport, vec2(20, 10), { shift: true }));
 * ```
 */
export function pointerAt(
  viewport: ITestViewport,
  point: IVec2,
  changes: Partial<ITestPointerInput> = {},
): ITestPointerInput {
  const { zoom, offset } = viewport;
  return {
    point,
    screen: vec2(offset.x + zoom * point.x, offset.y - zoom * point.y),
    pointerId: 1,
    button: 0,
    shift: false,
    alt: false,
    mod: false,
    ...changes,
  };
}
