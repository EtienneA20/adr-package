import { useCallback, useEffect, useState } from "react";

/** Durée par défaut de l'état « copié » ou « échec ». */
const DEFAULT_RESET_MS = 2000;

/**
 * État d'une copie : `idle` (rien à signaler), `copied` ou `failed` (presse-papiers indisponible
 * ou refusé).
 *
 * @example
 * ```ts
 * const status: CopyStatus = "copied";
 * ```
 * @since 0.3.0
 */
export type CopyStatus = "idle" | "copied" | "failed";

/**
 * Résultat de {@link useCopyToClipboard}.
 *
 * @example
 * ```ts
 * const { copy, status }: ICopyToClipboard = useCopyToClipboard();
 * ```
 * @since 0.3.0
 */
export interface ICopyToClipboard {
  /**
   * Copie un texte.
   *
   * @returns `true` si la copie a réussi.
   */
  copy: (text: string) => Promise<boolean>;
  /** État de la dernière copie, revenu à `idle` après le délai. */
  status: CopyStatus;
}

/**
 * Copie un texte dans le presse-papiers et garde l'état de la copie quelques secondes, pour
 * afficher une confirmation (« Copié ») ou un échec.
 *
 * À utiliser pour un bouton de copie maison ; `CopyableText` (`@etiennea20/adr-react/mui`) en
 * est la version prête à l'emploi. Ne lève jamais : un presse-papiers indisponible (contexte
 * non sécurisé, refus du navigateur) donne l'état `failed`.
 *
 * @param resetMs - Durée de l'état `copied` ou `failed`, en millisecondes. Par défaut 2000.
 * @returns La fonction de copie et l'état.
 * @example
 * ```tsx
 * const { copy, status } = useCopyToClipboard();
 * <Button onClick={() => void copy(book.isbn)}>{status === "copied" ? "Copié" : "Copier l'ISBN"}</Button>;
 * ```
 * @since 0.3.0
 */
export function useCopyToClipboard(resetMs = DEFAULT_RESET_MS): ICopyToClipboard {
  const [status, setStatus] = useState<CopyStatus>("idle");

  useEffect(() => {
    if (status === "idle") return undefined;
    const timer = setTimeout(() => {
      setStatus("idle");
    }, resetMs);
    return () => {
      clearTimeout(timer);
    };
  }, [status, resetMs]);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      return true;
    } catch {
      setStatus("failed");
      return false;
    }
  }, []);

  return { copy, status };
}
