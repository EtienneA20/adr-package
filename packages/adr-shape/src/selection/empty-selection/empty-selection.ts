import type { Selection } from "../selection-model";

/**
 * Sélection vide, partagée : comparer à cette constante évite un rendu React inutile.
 *
 * @example
 * ```ts
 * setSelection(EMPTY_SELECTION);
 * ```
 * @since 0.1.0
 */
export const EMPTY_SELECTION: Selection = Object.freeze([]);
