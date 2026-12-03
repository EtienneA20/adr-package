import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactElement, ReactNode } from "react";
import { type FieldValues, FormProvider, type UseFormReturn } from "react-hook-form";

import { mergeSx } from "../../mui-shared";
import { applyApiErrorToForm, SERVER_ERROR_KEY } from "../apply-api-error-to-form";
import { useUnsavedChangesWarning } from "../use-unsaved-changes-warning";

/**
 * Props de {@link RHFForm}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TOutput - Valeurs transmises à `onSubmit` (sortie du schéma).
 * @example
 * ```tsx
 * const props: IRHFFormProps<IBookForm> = { form, onSubmit: createBook, children: null };
 * ```
 * @since 0.3.0
 */
export interface IRHFFormProps<TValues extends FieldValues, TOutput = TValues> {
  /** Formulaire créé par `useForm` (avec `standardSchemaResolver` le plus souvent). */
  form: UseFormReturn<TValues, unknown, TOutput>;
  /**
   * Appelé avec les valeurs validées. Une promesse rejetée par une `ApiRequestError` est
   * reportée sur les champs (voir `applyApiErrorToForm`).
   */
  onSubmit: (values: TOutput) => unknown;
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
  /** Nom accessible du formulaire (`aria-label`), quand aucun titre visible ne le nomme. */
  label?: string | undefined;
  /** Identifiant HTML du formulaire (pour un bouton de soumission placé ailleurs : `form="…"`). */
  id?: string | undefined;
  /** Champs, sections et boutons du formulaire. */
  children: ReactNode;
  /** Styles MUI de l'élément `<form>`. */
  sx?: SxProps<Theme> | undefined;
}

/** Message de l'erreur globale quand l'erreur n'est pas une erreur d'API. */
const UNEXPECTED_MESSAGE =
  "L'enregistrement a échoué : le serveur n'a pas pu être joint ou une erreur inattendue s'est produite. Réessayez.";

/**
 * Formulaire react-hook-form relié au format d'erreur d'API : fournit le contexte aux champs
 * du package, soumet les valeurs validées et reporte les erreurs du serveur sur les champs.
 *
 * À utiliser pour tout formulaire qui enregistre des données : `onSubmit` reçoit les valeurs
 * déjà validées par le schéma ; s'il échoue avec une `ApiRequestError`, chaque problème
 * `errors[].path` est posé sur son champ et le reste devient l'erreur globale (affichée par
 * `RHFError`, avec la référence de l'erreur). Une autre erreur (réseau) donne une erreur
 * globale générique. Les champs n'ont pas besoin de `control` à l'intérieur.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TOutput - Valeurs transmises à `onSubmit`.
 * @param props - Voir {@link IRHFFormProps}.
 * @returns L'élément `<form>` et son contexte.
 * @example
 * ```tsx
 * const form = useForm({ resolver: standardSchemaResolver(createBookSchema), defaultValues });
 * <RHFForm form={form} onSubmit={(values) => api.post("/books", values)} warnUnsavedChanges>
 *   <RHFError />
 *   <RHFTextField name="title" label="Titre" required />
 *   <RHFFormActions><RHFSubmitButton /></RHFFormActions>
 * </RHFForm>;
 * ```
 * @since 0.3.0
 */
export function RHFForm<TValues extends FieldValues, TOutput = TValues>({
  form,
  onSubmit,
  onSuccess,
  onError,
  apiErrorFields,
  warnUnsavedChanges = false,
  label,
  id,
  children,
  sx,
}: IRHFFormProps<TValues, TOutput>): ReactElement {
  const { isDirty, isSubmitSuccessful } = form.formState;
  useUnsavedChangesWarning(warnUnsavedChanges && isDirty && !isSubmitSuccessful);

  const submit = async (values: TOutput): Promise<void> => {
    try {
      const result: unknown = await onSubmit(values);
      onSuccess?.(result, values);
    } catch (error) {
      if (!applyApiErrorToForm(error, form.setError, { fields: apiErrorFields })) {
        form.setError(SERVER_ERROR_KEY, { type: "unexpected", message: UNEXPECTED_MESSAGE });
      }
      onError?.(error);
    }
  };

  return (
    <FormProvider {...form}>
      <Box
        component="form"
        noValidate
        id={id}
        aria-label={label}
        onSubmit={(event) => void form.handleSubmit(submit)(event)}
        sx={mergeSx({ display: "grid", gap: 2 }, sx)}
      >
        {children}
      </Box>
    </FormProvider>
  );
}
