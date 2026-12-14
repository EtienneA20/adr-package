/**
 * Grille du document : pas principal et nombre de subdivisions par pas. L'affichage et
 * l'aimantation (activés ou non) sont des réglages de l'éditeur, pas du document.
 *
 * @example
 * ```ts
 * const fine: IGridSettings = { spacing: 5, subdivisions: 5 }; // lignes tous les 1 mm
 * ```
 * @since 0.1.0
 */
export interface IGridSettings {
  /** Pas principal (mm). */
  readonly spacing: number;
  /** Nombre de subdivisions d'un pas (entier ≥ 1). */
  readonly subdivisions: number;
}

/**
 * Grille par défaut : pas de 10 mm divisé en 10 (lignes fines au millimètre).
 *
 * @example
 * ```ts
 * createDocument({ grid: DEFAULT_GRID });
 * ```
 * @since 0.1.0
 */
export const DEFAULT_GRID: IGridSettings = { spacing: 10, subdivisions: 10 };
