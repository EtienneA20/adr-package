import type { IViewOrientation } from "../../view-options";

/**
 * Orientation de la caméra, lue et suivie sans rendre l'application à chaque image.
 *
 * @example
 * ```ts
 * const stop = source.subscribe(() => console.log(source.get().azimuth));
 * ```
 * @since 0.3.0
 */
export interface IOrientationSource {
  /** Orientation courante. */
  readonly get: () => IViewOrientation;
  /** Suit les changements ; renvoie la fonction qui arrête le suivi. */
  readonly subscribe: (listener: () => void) => () => void;
}

/** Orientation avant la première image : la vue de trois quarts. */
const INITIAL_ORIENTATION: IViewOrientation = { azimuth: 45, elevation: 30 };

/**
 * Crée le suivi de l'orientation d'une visionneuse.
 *
 * @returns Le suivi et sa mise à jour.
 * @internal
 */
export function createOrientationSource(): IOrientationSource & {
  readonly set: (orientation: IViewOrientation) => void;
} {
  let current = INITIAL_ORIENTATION;
  const listeners = new Set<() => void>();
  return {
    get: () => current,
    set: (orientation) => {
      current = orientation;
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
