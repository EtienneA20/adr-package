import { useCallback, useMemo, useSyncExternalStore } from "react";

/** Évènement émis dans l'onglet à chaque écriture : `storage` ne prévient que les autres onglets. */
const CHANGE_EVENT = "adr-local-storage";

/**
 * Options de {@link useLocalStorage}.
 *
 * @typeParam T - Type de la valeur.
 * @example
 * ```ts
 * const options: IUseLocalStorageOptions<"list" | "grid"> = {
 *   parse: (value) => (value === "grid" ? "grid" : "list"),
 * };
 * ```
 * @since 0.3.0
 */
export interface IUseLocalStorageOptions<T> {
  /** Stockage utilisé. Par défaut `window.localStorage` (`sessionStorage` pour un onglet). */
  storage?: Storage | undefined;
  /**
   * Valide la valeur lue (écrite par une autre version de l'application, ou à la main). Lever
   * une erreur fait revenir à la valeur par défaut. Par défaut : la valeur est acceptée telle quelle.
   */
  parse?: ((value: unknown) => T) | undefined;
}

/**
 * Fonction d'écriture renvoyée par {@link useLocalStorage} : une valeur, ou une fonction de la
 * valeur courante.
 *
 * @typeParam T - Type de la valeur.
 * @example
 * ```ts
 * const toggle = (set: LocalStorageSetter<boolean>) => set((current) => !current);
 * ```
 * @since 0.3.0
 */
export type LocalStorageSetter<T> = (value: T | ((current: T) => T)) => void;

/**
 * Stockage demandé, s'il est accessible (absent côté serveur, refusé par certains navigateurs).
 *
 * @param storage - Stockage fourni.
 * @returns Le stockage, ou `undefined`.
 */
function storageOf(storage: Storage | undefined): Storage | undefined {
  try {
    return storage ?? window.localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Lit le texte brut d'une clé.
 *
 * @param storage - Stockage.
 * @param key - Clé.
 * @returns Le texte, ou `null`.
 */
function readRaw(storage: Storage | undefined, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/**
 * Décode une valeur stockée en JSON ; une valeur absente, illisible ou refusée par `parse`
 * donne la valeur par défaut.
 *
 * @param raw - Texte stocké.
 * @param fallback - Valeur par défaut.
 * @param parse - Validation facultative.
 * @returns La valeur.
 */
function decode<T>(raw: string | null, fallback: T, parse: ((value: unknown) => T) | undefined): T {
  if (raw === null) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return parse ? parse(value) : (value as T);
  } catch {
    return fallback;
  }
}

/**
 * Valeur gardée dans le stockage du navigateur (JSON), comme un `useState` qui survit au
 * rechargement : préférences d'affichage, colonnes visibles d'un tableau, dernier onglet ouvert.
 *
 * Tous les composants qui lisent la même clé sont mis à jour ensemble, ainsi que les autres
 * onglets. Côté serveur et pendant l'hydratation, la valeur par défaut est renvoyée. Un stockage
 * plein ou refusé laisse la valeur inchangée sans erreur. Pas pour une donnée sensible (lisible
 * par tout script de la page).
 *
 * @typeParam T - Type de la valeur (sérialisable en JSON).
 * @param key - Clé dans le stockage.
 * @param defaultValue - Valeur quand rien n'est enregistré.
 * @param options - Voir {@link IUseLocalStorageOptions}.
 * @returns La valeur, la fonction d'écriture et la fonction de suppression.
 * @example
 * ```tsx
 * const [view, setView] = useLocalStorage<"list" | "grid">("livres:vue", "list");
 * <ToggleButtonGroup exclusive value={view} onChange={(_, next) => next && setView(next)} />;
 * ```
 * @since 0.3.0
 */
export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
  options: IUseLocalStorageOptions<T> = {},
): readonly [T, LocalStorageSetter<T>, () => void] {
  const storage = storageOf(options.storage);
  const { parse } = options;

  const subscribe = useCallback(
    (onChange: () => void) => {
      const onEvent = (event: Event): void => {
        const changedKey =
          event instanceof StorageEvent ? event.key : (event as CustomEvent<string>).detail;
        if (changedKey === key || changedKey === null) onChange();
      };
      window.addEventListener("storage", onEvent);
      window.addEventListener(CHANGE_EVENT, onEvent);
      return () => {
        window.removeEventListener("storage", onEvent);
        window.removeEventListener(CHANGE_EVENT, onEvent);
      };
    },
    [key],
  );
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(storage, key),
    () => null,
  );
  const value = useMemo(() => decode(raw, defaultValue, parse), [raw, defaultValue, parse]);

  const write = useCallback(
    (next: string | null) => {
      try {
        if (next === null) storage?.removeItem(key);
        else storage?.setItem(key, next);
        window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
      } catch {
        // Stockage plein ou refusé : la valeur reste celle d'avant.
      }
    },
    [storage, key],
  );
  const setValue = useCallback<LocalStorageSetter<T>>(
    (next) => {
      const current = decode(readRaw(storage, key), defaultValue, parse);
      const resolved = typeof next === "function" ? (next as (value: T) => T)(current) : next;
      write(JSON.stringify(resolved));
    },
    [storage, key, defaultValue, parse, write],
  );
  const remove = useCallback(() => {
    write(null);
  }, [write]);

  return [value, setValue, remove] as const;
}
