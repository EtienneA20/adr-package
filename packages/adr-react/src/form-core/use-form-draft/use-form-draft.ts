import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { DefaultValues, FieldValues, UseFormReturn } from "react-hook-form";

import type { IRHFFormDraftOptions, IRHFPendingDraft } from "../rhf-form-types";

/** Préfixe des clés de brouillon dans le stockage, pour ne pas heurter celles de l'application. */
const DRAFT_KEY_PREFIX = "adr-draft:";
/** Délai par défaut entre la dernière saisie et l'enregistrement. */
const DEFAULT_DEBOUNCE_MS = 500;

/** Brouillon tel qu'il est enregistré. */
interface IStoredDraft {
  savedAt: string;
  values: unknown;
}

/**
 * Brouillon d'un formulaire : celui qui attend une décision, et l'effacement après un envoi.
 *
 * @internal
 */
export interface IFormDraft {
  /** Brouillon retrouvé, en attente de restauration. */
  pendingDraft: IRHFPendingDraft | undefined;
  /** Supprime le brouillon enregistré (après un envoi réussi). */
  clearDraft: () => void;
}

/**
 * Stockage du brouillon. Lu à l'exécution seulement (jamais au chargement du module, pour le
 * rendu côté serveur) ; un navigateur qui refuse l'accès au stockage désactive le brouillon.
 *
 * @param options - Options du brouillon.
 * @returns Le stockage, s'il est accessible.
 */
function storageOf(options: IRHFFormDraftOptions): Storage | undefined {
  try {
    return options.storage ?? window.localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Lit un brouillon. Un contenu illisible (autre version de l'application, saisie à la main)
 * est ignoré plutôt que d'empêcher l'affichage du formulaire.
 *
 * @param storage - Stockage.
 * @param key - Clé complète.
 * @returns Le brouillon, s'il est valide.
 */
function readDraft(storage: Storage | undefined, key: string): IStoredDraft | undefined {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(key) ?? "null");
    const draft = parsed as Partial<IStoredDraft> | null;
    return typeof draft?.savedAt === "string" && typeof draft.values === "object"
      ? { savedAt: draft.savedAt, values: draft.values }
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Retire les fichiers : un `File` ne se sérialise pas (il deviendrait `{}`), et un tableau de
 * fichiers deviendrait `[null]` au lieu d'une liste vide.
 *
 * @param _key - Clé (inutilisée).
 * @param value - Valeur à sérialiser.
 * @returns La valeur, sans les fichiers.
 */
function withoutFiles(_key: string, value: unknown): unknown {
  const isFile = (item: unknown): boolean => typeof Blob !== "undefined" && item instanceof Blob;
  if (Array.isArray(value)) return value.filter((item) => !isFile(item));
  return isFile(value) ? undefined : value;
}

/**
 * Enregistre un brouillon. Un stockage plein ou refusé n'interrompt pas la saisie.
 *
 * @param storage - Stockage.
 * @param key - Clé complète.
 * @param values - Valeurs du formulaire.
 */
function writeDraft(storage: Storage | undefined, key: string, values: unknown): void {
  try {
    const draft: IStoredDraft = { savedAt: new Date().toISOString(), values };
    storage?.setItem(key, JSON.stringify(draft, withoutFiles));
  } catch {
    // Brouillon facultatif : le formulaire fonctionne sans.
  }
}

/**
 * Aucun abonnement : sert seulement à distinguer le rendu serveur (et l'hydratation) du rendu
 * dans le navigateur.
 *
 * @returns La fonction de désabonnement.
 */
function subscribeNothing(): () => void {
  return () => undefined;
}

/**
 * Vrai dans le navigateur une fois l'hydratation passée : le brouillon, lu dans le stockage du
 * navigateur, n'est proposé qu'à ce moment pour que le rendu serveur et l'hydratation coïncident.
 *
 * @returns Le rendu a-t-il lieu dans le navigateur après hydratation.
 */
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

/**
 * Brouillon auto-sauvegardé d'un formulaire. Seules les saisies de l'utilisateur sont
 * enregistrées (pas les `reset` ni les `setValue` du code), et rien n'est enregistré quand
 * `active` est faux (mode consultation). Le brouillon est lu une fois, au premier rendu.
 *
 * @param form - Formulaire.
 * @param options - Options du brouillon ; `undefined` le désactive.
 * @param active - Enregistre les saisies.
 * @returns Le brouillon en attente et l'effacement.
 * @internal
 */
export function useFormDraft<TValues extends FieldValues, TOutput>(
  form: UseFormReturn<TValues, unknown, TOutput>,
  options: IRHFFormDraftOptions | undefined,
  active: boolean,
): IFormDraft {
  const key = options ? `${DRAFT_KEY_PREFIX}${options.key}` : undefined;
  const storage = options ? storageOf(options) : undefined;
  const [found, setFound] = useState(() => (key ? readDraft(storage, key) : undefined));
  const isClient = useIsClient();
  const autoRestore = options?.restore === "auto";
  const debounceMs = options?.debounceMs ?? DEFAULT_DEBOUNCE_MS;
  const { reset, watch } = form;

  const restoreValues = useCallback(
    (values: unknown) => {
      reset(values as DefaultValues<TValues>, { keepDefaultValues: true });
    },
    [reset],
  );

  useEffect(() => {
    if (found && autoRestore) restoreValues(found.values);
  }, [found, autoRestore, restoreValues]);

  useEffect(() => {
    if (!key || !active) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const subscription = watch((values, info) => {
      if (info.type !== "change") return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        writeDraft(storage, key, values);
      }, debounceMs);
    });
    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [key, storage, active, debounceMs, watch]);

  const clearDraft = useCallback(() => {
    if (key) storage?.removeItem(key);
    setFound(undefined);
  }, [key, storage]);

  const pendingDraft = useMemo<IRHFPendingDraft | undefined>(() => {
    if (!found || !isClient || autoRestore) return undefined;
    return {
      savedAt: found.savedAt,
      restore: () => {
        restoreValues(found.values);
        setFound(undefined);
      },
      discard: clearDraft,
    };
  }, [found, isClient, autoRestore, restoreValues, clearDraft]);

  return { pendingDraft, clearDraft };
}
