import { useCallback, useMemo, useState } from "react";

/**
 * État et commandes renvoyés par {@link useCrudDetail}.
 *
 * @typeParam TItem - Entité éditée.
 * @example
 * ```ts
 * const detail: ICrudDetail<IBook> = useCrudDetail(book);
 * ```
 * @since 0.3.0
 */
export interface ICrudDetail<TItem> {
  /** Version de référence (chargée ou enregistrée). */
  original: TItem;
  /** Version en cours de modification. */
  draft: TItem;
  /** Le brouillon diffère-t-il de la référence (comparaison des valeurs JSON). */
  isDirty: boolean;
  /** Remplace le brouillon : valeur, ou fonction du brouillon courant. */
  setDraft: (next: TItem | ((draft: TItem) => TItem)) => void;
  /** Fusionne des champs dans le brouillon (entité objet). */
  patch: (changes: Partial<TItem>) => void;
  /** Abandonne les modifications ; avec une valeur, remplace aussi la référence (après rechargement). */
  reset: (next?: TItem) => void;
  /** Fait du brouillon la nouvelle référence (après un enregistrement réussi). */
  commit: () => void;
}

/** Référence et brouillon, modifiés ensemble par `reset`. */
interface IDetailState<TItem> {
  original: TItem;
  draft: TItem;
}

/**
 * Compare deux valeurs sérialisables par leur JSON : suffisant pour des données d'API, et
 * insensible à l'identité des objets recréés à chaque modification.
 *
 * @param left - Première valeur.
 * @param right - Seconde valeur.
 * @returns Les valeurs sont-elles égales.
 */
function sameValue(left: unknown, right: unknown): boolean {
  return left === right || JSON.stringify(left) === JSON.stringify(right);
}

/**
 * Brouillon d'une entité : la référence chargée, la version modifiée, et la comparaison des
 * deux, sans requête.
 *
 * À utiliser pour une fiche modifiée hors d'un formulaire react-hook-form (réglages à
 * interrupteurs, éditeur riche, glisser-déposer) : bouton « Enregistrer » actif seulement si
 * `isDirty`, « Annuler » avec `reset`, puis `commit` une fois la réponse du serveur reçue. Pour un
 * formulaire, `RHFForm` gère déjà ces états. Les valeurs doivent être sérialisables en JSON.
 *
 * @typeParam TItem - Entité éditée.
 * @param initial - Référence au premier rendu. Les changements ultérieurs de cet argument sont
 * ignorés : appeler `reset(nouvelleValeur)` après un rechargement.
 * @returns L'état et les commandes.
 * @example
 * ```tsx
 * const settings = useCrudDetail(loadedSettings);
 * <Switch checked={settings.draft.notifyByEmail} onChange={(_, on) => settings.patch({ notifyByEmail: on })} />
 * <Button disabled={!settings.isDirty} onClick={() => save(settings.draft).then(settings.commit)}>Enregistrer</Button>;
 * ```
 * @since 0.3.0
 */
export function useCrudDetail<TItem>(initial: TItem): ICrudDetail<TItem> {
  const [state, setState] = useState<IDetailState<TItem>>({ original: initial, draft: initial });

  const setDraft = useCallback((next: TItem | ((draft: TItem) => TItem)) => {
    setState((current) => ({
      ...current,
      draft: typeof next === "function" ? (next as (draft: TItem) => TItem)(current.draft) : next,
    }));
  }, []);
  const patch = useCallback((changes: Partial<TItem>) => {
    setState((current) => ({ ...current, draft: { ...current.draft, ...changes } }));
  }, []);
  const reset = useCallback((next?: TItem) => {
    setState((current) => {
      const original = next ?? current.original;
      return { original, draft: original };
    });
  }, []);
  const commit = useCallback(() => {
    setState((current) => ({ ...current, original: current.draft }));
  }, []);

  const isDirty = useMemo(() => !sameValue(state.original, state.draft), [state]);
  return { ...state, isDirty, setDraft, patch, reset, commit };
}
