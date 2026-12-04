import type { BaseSyntheticEvent } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

import { applyApiErrorToForm, SERVER_ERROR_KEY } from "../apply-api-error-to-form";

/** Message de l'erreur globale quand l'erreur n'est pas une erreur d'API. */
const UNEXPECTED_MESSAGE =
  "L'enregistrement a échoué : le serveur n'a pas pu être joint ou une erreur inattendue s'est produite. Réessayez.";

/**
 * Ce que fait la soumission d'un `RHFFormProvider`.
 *
 * @internal
 */
export interface ISubmitHandlerOptions<TOutput> {
  /** Reçoit les valeurs validées. */
  onSubmit?: ((values: TOutput) => unknown) | undefined;
  /** Appelé après un envoi réussi. */
  onSuccess?: ((result: unknown, values: TOutput) => void) | undefined;
  /** Appelé avec l'erreur d'un envoi, après son report sur le formulaire. */
  onError?: ((error: unknown) => void) | undefined;
  /** Chemins affichés (les autres problèmes d'API rejoignent l'erreur globale). */
  apiErrorFields?: readonly string[] | undefined;
  /** Mode consultation : rien n'est soumis (touche Entrée dans un champ en lecture seule). */
  readOnly: boolean;
  /** Efface le brouillon après un envoi réussi. */
  clearDraft: () => void;
}

/**
 * Crée la soumission d'un formulaire : validation par react-hook-form, appel de `onSubmit`, puis
 * report des erreurs d'API sur les champs (ou erreur globale générique pour une autre erreur).
 *
 * @param form - Formulaire.
 * @param options - Voir {@link ISubmitHandlerOptions}.
 * @returns Le gestionnaire, à brancher sur `onSubmit` d'un `<form>` ou à appeler directement.
 * @internal
 */
export function createSubmitHandler<TValues extends FieldValues, TOutput>(
  form: UseFormReturn<TValues, unknown, TOutput>,
  options: ISubmitHandlerOptions<TOutput>,
): (event?: BaseSyntheticEvent) => Promise<void> {
  const submit = async (values: TOutput): Promise<void> => {
    try {
      const result: unknown = await options.onSubmit?.(values);
      options.clearDraft();
      options.onSuccess?.(result, values);
    } catch (error) {
      if (!applyApiErrorToForm(error, form.setError, { fields: options.apiErrorFields })) {
        form.setError(SERVER_ERROR_KEY, { type: "unexpected", message: UNEXPECTED_MESSAGE });
      }
      options.onError?.(error);
    }
  };
  return (event) => {
    if (options.readOnly) {
      event?.preventDefault();
      return Promise.resolve();
    }
    return form.handleSubmit(submit)(event);
  };
}
