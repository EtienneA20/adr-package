import type { ISnapOptions } from "../../snap";

/**
 * Réglages d'aimantation de l'éditeur : ceux de `snapPoint`, avec un rayon en pixels (converti
 * en millimètres selon le zoom) et un interrupteur. La grille vient du document si `grid`
 * n'est pas fourni ; l'origine est le début de chaque geste.
 *
 * @example
 * ```ts
 * store.setSnapping({ kinds: [ESnapKind.ANCHOR, ESnapKind.GRID] });
 * ```
 * @since 0.1.0
 */
export interface ISnapSettings extends Omit<ISnapOptions, "radius" | "origin"> {
  /** Aimantation active (Alt la suspend pendant un geste). */
  readonly enabled: boolean;
  /** Rayon d'attraction (pixels). */
  readonly radius: number;
}

/**
 * Réglages d'aimantation par défaut : active, rayon de 8 pixels, tous les types.
 *
 * @example
 * ```ts
 * const store = createShapeEditorStore(document, { snapping: DEFAULT_SNAP_SETTINGS });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_SNAP_SETTINGS: ISnapSettings = { enabled: true, radius: 8 };
