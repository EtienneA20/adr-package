import { createContext } from "react";

import type { IRHFFormContext } from "../rhf-form-types";

/**
 * Soumission hors d'un `RHFFormProvider` : rien à soumettre.
 *
 * @returns Une promesse résolue.
 */
function submitNothing(): Promise<void> {
  return Promise.resolve();
}

/**
 * Désenregistrement sans effet.
 */
function unregisterNothing(): void {
  // Rien n'a été enregistré.
}

/**
 * Enregistrement d'un libellé hors d'un `RHFFormProvider` : ignoré.
 *
 * @returns Le désenregistrement, sans effet.
 */
function registerNothing(): () => void {
  return unregisterNothing;
}

/**
 * Libellé d'un champ hors d'un `RHFFormProvider` : inconnu.
 *
 * @returns `undefined`.
 */
function noLabel(): undefined {
  return undefined;
}

/**
 * Contexte hors d'un `RHFFormProvider` : les champs restent utilisables avec un simple
 * `FormProvider` de react-hook-form (ou la prop `control`), sans défauts ni brouillon.
 *
 * @internal
 */
export const DEFAULT_RHF_FORM_CONTEXT: IRHFFormContext = {
  mode: "edit",
  fieldDefaults: {},
  pendingDraft: undefined,
  submit: submitNothing,
  registerField: registerNothing,
  fieldLabel: noLabel,
};

/**
 * Contexte fourni par `RHFFormProvider`, lu par `useRHFFormContext`.
 *
 * @internal
 */
export const RHFFormContext = createContext<IRHFFormContext>(DEFAULT_RHF_FORM_CONTEXT);
