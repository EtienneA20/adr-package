/**
 * Réglages des outils de dessin.
 *
 * @example
 * ```ts
 * store.setDrawing({ polygonSides: 8 });
 * ```
 * @since 0.2.0
 */
export interface IDrawSettings {
  /** Nombre de côtés de l'outil Polygone (entier d'au moins 3). */
  readonly polygonSides: number;
}

/**
 * Réglages de dessin par défaut : un hexagone.
 *
 * @example
 * ```ts
 * DEFAULT_DRAW_SETTINGS.polygonSides; // 6
 * ```
 * @since 0.2.0
 */
export const DEFAULT_DRAW_SETTINGS: IDrawSettings = { polygonSides: 6 };
