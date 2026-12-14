/**
 * Stockage du brouillon d'un configurateur, fourni par l'application (stockage local, base de
 * données, API) : du texte opaque, lu et écrit de façon asynchrone.
 *
 * @example
 * ```ts
 * const storage: IDraftStorage = {
 *   load: async () => (await fetch("/api/brouillon")).text(),
 *   save: async (text) => { await fetch("/api/brouillon", { method: "PUT", body: text }); },
 *   clear: async () => { await fetch("/api/brouillon", { method: "DELETE" }); },
 * };
 * ```
 * @since 0.1.0
 */
export interface IDraftStorage {
  /** Lit le brouillon enregistré, `undefined` s'il n'y en a pas. */
  readonly load: () => Promise<string | undefined>;
  /** Enregistre le brouillon. */
  readonly save: (text: string) => Promise<void>;
  /** Efface le brouillon (configuration terminée ou abandonnée). */
  readonly clear: () => Promise<void>;
}

/**
 * Stockage de brouillon dans le `localStorage` du navigateur, sous une clé. Un stockage
 * indisponible (navigation privée, quota dépassé, rendu serveur) n'interrompt pas la
 * configuration : la lecture ne rend rien et l'écriture est ignorée.
 *
 * @param key - Clé du brouillon (une par configurateur).
 * @returns Le stockage.
 * @example
 * ```tsx
 * const storage = useMemo(() => createLocalStorageDraft("configurateur-plaque"), []);
 * const configurator = useConfigurator(steps, { storage, parseDocument: parseShapeDocument });
 * ```
 * @since 0.1.0
 */
export function createLocalStorageDraft(key: string): IDraftStorage {
  return {
    load: () => {
      try {
        return Promise.resolve(localStorage.getItem(key) ?? undefined);
      } catch {
        return Promise.resolve(undefined);
      }
    },
    save: (text) => {
      try {
        localStorage.setItem(key, text);
      } catch {
        // Quota dépassé ou stockage indisponible : le brouillon n'est simplement pas gardé.
      }
      return Promise.resolve();
    },
    clear: () => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Stockage indisponible : rien à effacer.
      }
      return Promise.resolve();
    },
  };
}
