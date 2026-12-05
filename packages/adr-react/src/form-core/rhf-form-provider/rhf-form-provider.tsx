import { type ReactElement, type ReactNode, useCallback, useMemo, useRef } from "react";
import { type FieldValues, FormProvider, type UseFormReturn } from "react-hook-form";

import { RHFFormContext } from "../rhf-form-context";
import type {
  IRHFFieldDefaults,
  IRHFFormContext,
  IRHFFormDraftOptions,
  RHFFormMode,
} from "../rhf-form-types";
import { createSubmitHandler } from "../submit-handler";
import { useFormDraft } from "../use-form-draft";
import { useUnsavedChangesWarning } from "../use-unsaved-changes-warning";

/**
 * Props de {@link RHFFormProvider}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TOutput - Valeurs transmises à `onSubmit` (sortie du schéma).
 * @example
 * ```tsx
 * const props: IRHFFormProviderProps<IBookForm> = { form, onSubmit: createBook, children: null };
 * ```
 * @since 0.3.0
 */
export interface IRHFFormProviderProps<TValues extends FieldValues, TOutput = TValues> {
  /** Formulaire créé par `useForm` (avec `standardSchemaResolver` le plus souvent). */
  form: UseFormReturn<TValues, unknown, TOutput>;
  /**
   * Appelé avec les valeurs validées. Une promesse rejetée par une `ApiRequestError` est
   * reportée sur les champs (voir `applyApiErrorToForm`).
   */
  onSubmit?: ((values: TOutput) => unknown) | undefined;
  /** Appelé après une soumission réussie, avec le résultat de `onSubmit` et les valeurs. */
  onSuccess?: ((result: unknown, values: TOutput) => void) | undefined;
  /** Appelé avec toute erreur de `onSubmit` (après son report sur le formulaire). */
  onError?: ((error: unknown) => void) | undefined;
  /**
   * Chemins des champs affichés, pour que les problèmes d'API sur d'autres chemins rejoignent
   * l'erreur globale. Par défaut : tout chemin est posé sur son champ.
   */
  apiErrorFields?: readonly string[] | undefined;
  /** Demande confirmation avant de quitter la page tant qu'il reste des modifications. */
  warnUnsavedChanges?: boolean | undefined;
  /**
   * `edit` (par défaut) ou `view` : en consultation, les champs sont en lecture seule, les
   * boutons d'envoi et de réinitialisation sont masqués et rien n'est soumis.
   */
  mode?: RHFFormMode | undefined;
  /** Valeurs par défaut des champs (taille, variante, largeur, désactivation, lecture seule). */
  fieldDefaults?: IRHFFieldDefaults | undefined;
  /** Brouillon auto-sauvegardé dans le stockage du navigateur (voir `RHFDraftAlert`). */
  draft?: IRHFFormDraftOptions | undefined;
  /** Champs, sections et boutons du formulaire. */
  children: ReactNode;
}

/** Aucun défaut : objet partagé pour garder un contexte stable. */
const NO_DEFAULTS: IRHFFieldDefaults = {};

/**
 * Registre des libellés de champs, sans nouveau rendu : `RHFError` le lit après une
 * soumission, quand tous les champs affichés se sont déjà enregistrés.
 *
 * @returns L'enregistrement et la lecture d'un libellé.
 */
function useFieldLabels(): Pick<IRHFFormContext, "registerField" | "fieldLabel"> {
  const labels = useRef(new Map<string, string>());
  const registerField = useCallback((name: string, label: string) => {
    labels.current.set(name, label);
    return () => {
      if (labels.current.get(name) === label) labels.current.delete(name);
    };
  }, []);
  const fieldLabel = useCallback((name: string) => labels.current.get(name), []);
  return { registerField, fieldLabel };
}

/**
 * Fournit un formulaire react-hook-form à ses champs (`FormProvider`) avec les fonctionnalités
 * du package : soumission reliée au format d'erreur d'API, mode consultation / édition, valeurs
 * par défaut des champs, brouillon auto-sauvegardé, libellés pour le résumé `RHFError` et
 * alerte avant de quitter la page.
 *
 * À utiliser quand le formulaire n'est pas un simple `<form>` : bouton d'envoi dans les actions
 * d'une fenêtre (`useRHFFormContext().submit`), fiche affichée en consultation puis en édition.
 * Pour un formulaire classique, `RHFForm` l'inclut déjà avec l'élément `<form>`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TOutput - Valeurs transmises à `onSubmit`.
 * @param props - Voir {@link IRHFFormProviderProps}.
 * @returns Le contexte du formulaire autour de `children`.
 * @example
 * ```tsx
 * <RHFFormProvider form={form} onSubmit={save} mode={isEditing ? "edit" : "view"}>
 *   <DialogContent><RHFTextField name="title" label="Titre" /></DialogContent>
 *   <DialogActions><SaveButton /></DialogActions>
 * </RHFFormProvider>;
 * ```
 * @since 0.3.0
 */
export function RHFFormProvider<TValues extends FieldValues, TOutput = TValues>(
  props: IRHFFormProviderProps<TValues, TOutput>,
): ReactElement {
  const { form, onSubmit, onSuccess, onError, apiErrorFields } = props;
  const mode = props.mode ?? "edit";
  const fieldDefaults = props.fieldDefaults ?? NO_DEFAULTS;
  const { isDirty, isSubmitSuccessful } = form.formState;
  useUnsavedChangesWarning(
    props.warnUnsavedChanges === true && mode === "edit" && isDirty && !isSubmitSuccessful,
  );
  const { pendingDraft, clearDraft } = useFormDraft(form, props.draft, mode === "edit");
  const { registerField, fieldLabel } = useFieldLabels();

  const context = useMemo<IRHFFormContext>(
    () => ({
      mode,
      fieldDefaults,
      pendingDraft,
      registerField,
      fieldLabel,
      submit: createSubmitHandler(form, {
        onSubmit,
        onSuccess,
        onError,
        apiErrorFields,
        readOnly: mode === "view",
        clearDraft,
      }),
    }),
    [
      mode,
      fieldDefaults,
      pendingDraft,
      registerField,
      fieldLabel,
      form,
      onSubmit,
      onSuccess,
      onError,
      apiErrorFields,
      clearDraft,
    ],
  );

  return (
    <FormProvider {...form}>
      <RHFFormContext.Provider value={context}>{props.children}</RHFFormContext.Provider>
    </FormProvider>
  );
}
