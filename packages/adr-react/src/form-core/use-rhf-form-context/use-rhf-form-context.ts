import { useContext } from "react";

import { RHFFormContext } from "../rhf-form-context";
import type { IRHFFormContext } from "../rhf-form-types";

/**
 * Lit le contexte du `RHFFormProvider` (ou du `RHFForm`) englobant : mode, valeurs par défaut
 * des champs, brouillon en attente et soumission.
 *
 * À utiliser dans un composant personnalisé placé dans le formulaire (bouton d'envoi d'une
 * fenêtre, bascule consultation / édition). Hors d'un provider, renvoie un contexte neutre
 * (mode `edit`, aucun défaut, `submit` sans effet) : aucun champ ne casse.
 *
 * @returns Le contexte du formulaire.
 * @example
 * ```tsx
 * function SaveButton() {
 *   const { mode, submit } = useRHFFormContext();
 *   if (mode === "view") return null;
 *   return <Button onClick={() => void submit()}>Enregistrer</Button>;
 * }
 * ```
 * @since 0.3.0
 */
export function useRHFFormContext(): IRHFFormContext {
  return useContext(RHFFormContext);
}
