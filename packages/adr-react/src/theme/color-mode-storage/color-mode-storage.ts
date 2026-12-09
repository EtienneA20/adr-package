/**
 * Où mémoriser le mode d'affichage choisi par l'utilisateur ({@link useColorMode},
 * {@link ColorModeToggle}).
 *
 * - `COOKIE` (par défaut) : lisible au rendu serveur (Next.js), qui pose `data-theme` dans le
 *   HTML ; la page s'affiche directement dans le bon mode.
 * - `LOCAL_STORAGE` : site statique ou application sans rendu serveur, avec un script en tête
 *   de page qui pose `data-theme` avant le premier rendu.
 *
 * @example
 * ```tsx
 * <ColorModeToggle storage={EColorModeStorage.LOCAL_STORAGE} />
 * ```
 * @since 0.4.0
 */
export const EColorModeStorage = {
  COOKIE: "cookie",
  LOCAL_STORAGE: "localStorage",
} as const;

/** Valeur possible de {@link EColorModeStorage}. */
export type EColorModeStorage = (typeof EColorModeStorage)[keyof typeof EColorModeStorage];
