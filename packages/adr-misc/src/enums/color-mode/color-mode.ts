/**
 * Mode d'affichage d'une interface, choisi par l'utilisateur : clair (par défaut) ou sombre.
 * Le thème du système n'est jamais suivi (conventions d'UI adr).
 *
 * À utiliser pour la valeur de l'attribut `data-theme` de `<html>`, et pour celle mémorisée
 * (cookie ou `localStorage`, sous la clé {@link COLOR_MODE_KEY}).
 *
 * @example
 * ```ts
 * document.documentElement.dataset.theme = EColorMode.DARK; // "dark"
 * ```
 * @since 0.6.0
 */
export const EColorMode = {
  LIGHT: "light",
  DARK: "dark",
} as const;

/** Valeur possible de {@link EColorMode}. */
export type EColorMode = (typeof EColorMode)[keyof typeof EColorMode];

/**
 * Nom du cookie et clé `localStorage` qui mémorisent le mode d'affichage ({@link EColorMode}).
 *
 * À utiliser pour relire le choix de l'utilisateur au rendu serveur (cookie) ou dans le script
 * de tête de page qui pose `data-theme` avant le premier rendu (pas de flash de couleur).
 *
 * @example
 * ```ts
 * const mode = parseColorMode((await cookies()).get(COLOR_MODE_KEY)?.value);
 * ```
 * @since 0.6.0
 */
export const COLOR_MODE_KEY = "theme";
