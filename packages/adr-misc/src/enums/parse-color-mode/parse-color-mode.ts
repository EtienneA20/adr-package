import { EColorMode } from "../color-mode";
import { isEnumValue } from "../is-enum-value";

/**
 * Lit un mode d'affichage mémorisé (cookie, `localStorage`, paramètre) : la valeur si elle est
 * un {@link EColorMode}, sinon le mode clair.
 *
 * À utiliser au rendu serveur ou au démarrage de l'application, pour ne jamais propager une
 * valeur inconnue (cookie absent ou modifié à la main) dans `data-theme`.
 *
 * @param value - Valeur lue, de n'importe quel type (`undefined` si absente).
 * @returns Le mode, `EColorMode.LIGHT` par défaut.
 * @example
 * ```ts
 * parseColorMode("dark"); // "dark"
 * parseColorMode(undefined); // "light"
 * parseColorMode("system"); // "light"
 * ```
 * @since 0.6.0
 */
export function parseColorMode(value: unknown): EColorMode {
  return isEnumValue(EColorMode, value) ? value : EColorMode.LIGHT;
}
