import { COLOR_MODE_KEY, EColorMode, parseColorMode } from "@etiennea20/adr-misc";
import { useCallback, useSyncExternalStore } from "react";

import { EColorModeStorage } from "../color-mode-storage";

/**
 * Options de {@link useColorMode}.
 *
 * @example
 * ```ts
 * const options: IUseColorModeOptions = { storage: EColorModeStorage.COOKIE, initialMode };
 * ```
 * @since 0.4.0
 */
export interface IUseColorModeOptions {
  /** Où mémoriser le choix. Par défaut : cookie. */
  storage?: EColorModeStorage | undefined;
  /**
   * Mode connu au rendu serveur (lu dans le cookie avec `parseColorMode`), utilisé jusqu'à
   * l'hydratation. Par défaut : clair.
   */
  initialMode?: EColorMode | undefined;
}

/**
 * Mode d'affichage courant et fonctions pour le changer, renvoyés par {@link useColorMode}.
 *
 * @example
 * ```ts
 * const { mode, toggle }: IColorModeState = useColorMode();
 * ```
 * @since 0.4.0
 */
export interface IColorModeState {
  /** Mode courant, lu sur l'attribut `data-theme` de `<html>`. */
  mode: EColorMode;
  /**
   * Applique un mode (`data-theme`) et le mémorise.
   *
   * @param mode - Mode à appliquer.
   */
  setMode: (mode: EColorMode) => void;
  /** Passe au mode opposé. */
  toggle: () => void;
}

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** Abonnés de la page, prévenus aussitôt d'un changement fait par `setMode`. */
const listeners = new Set<() => void>();

/**
 * Suit le mode de la page : `setMode` prévient les abonnés aussitôt (toutes les bascules restent
 * synchronisées), et un `MutationObserver` sur `data-theme` capte les changements faits hors de
 * React (script, extension), signalés après coup.
 *
 * @param onChange - Rappel de React.
 * @returns La fonction de désabonnement.
 */
function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    listeners.delete(onChange);
    observer.disconnect();
  };
}

function readMode(): EColorMode {
  return parseColorMode(document.documentElement.dataset.theme);
}

/**
 * Mémorise le mode. Pourquoi le `try` : `localStorage` lève une erreur quand il est
 * indisponible (navigation privée, stockage plein) ; le choix vaut alors pour la page.
 *
 * @param storage - Emplacement.
 * @param mode - Mode choisi.
 */
function persist(storage: EColorModeStorage, mode: EColorMode): void {
  if (storage === EColorModeStorage.COOKIE) {
    document.cookie = `${COLOR_MODE_KEY}=${mode}; Path=/; Max-Age=${String(ONE_YEAR_IN_SECONDS)}; SameSite=Lax`;
    return;
  }
  try {
    localStorage.setItem(COLOR_MODE_KEY, mode);
  } catch {
    // Stockage indisponible : le mode reste appliqué à la page.
  }
}

/**
 * Lit et change le mode d'affichage (clair ou sombre) selon les conventions d'UI adr : le mode
 * est l'attribut `data-theme` de `<html>` (suivi par `AdrThemeProvider`), mémorisé dans un
 * cookie ou `localStorage` sous la clé `COLOR_MODE_KEY`, et le thème du système n'est jamais
 * suivi.
 *
 * À utiliser pour une bascule sur mesure (menu, raccourci clavier) ; sinon
 * {@link ColorModeToggle} suffit. Compatible avec le rendu serveur : `initialMode` sert jusqu'à
 * l'hydratation, puis le mode est lu sur `<html>`.
 *
 * @param options - Emplacement de mémorisation et mode connu au rendu serveur.
 * @returns Le mode courant, `setMode` et `toggle`.
 * @example
 * ```tsx
 * const { mode, toggle } = useColorMode();
 * <MenuItem onClick={toggle}>{mode === EColorMode.DARK ? "Mode clair" : "Mode sombre"}</MenuItem>;
 * ```
 * @since 0.4.0
 */
export function useColorMode(options: IUseColorModeOptions = {}): IColorModeState {
  const { storage = EColorModeStorage.COOKIE, initialMode = EColorMode.LIGHT } = options;
  const mode = useSyncExternalStore(subscribe, readMode, () => initialMode);
  const setMode = useCallback(
    (next: EColorMode) => {
      document.documentElement.dataset.theme = next;
      persist(storage, next);
      for (const listener of listeners) listener();
    },
    [storage],
  );
  const toggle = useCallback(() => {
    setMode(readMode() === EColorMode.DARK ? EColorMode.LIGHT : EColorMode.DARK);
  }, [setMode]);
  return { mode, setMode, toggle };
}
