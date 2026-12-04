import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactElement, ReactNode } from "react";
import type { FieldValues } from "react-hook-form";

import { mergeSx } from "../../mui-shared";
import { type IRHFFormProviderProps, RHFFormProvider } from "../rhf-form-provider";
import { useRHFFormContext } from "../use-rhf-form-context";

/**
 * Props de {@link RHFForm} : celles de `RHFFormProvider`, et celles de l'élément `<form>`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TOutput - Valeurs transmises à `onSubmit` (sortie du schéma).
 * @example
 * ```tsx
 * const props: IRHFFormProps<IBookForm> = { form, onSubmit: createBook, children: null };
 * ```
 * @since 0.3.0
 */
export interface IRHFFormProps<
  TValues extends FieldValues,
  TOutput = TValues,
> extends IRHFFormProviderProps<TValues, TOutput> {
  /** Nom accessible du formulaire (`aria-label`), quand aucun titre visible ne le nomme. */
  label?: string | undefined;
  /** Identifiant HTML du formulaire (pour un bouton de soumission placé ailleurs : `form="…"`). */
  id?: string | undefined;
  /** Styles MUI de l'élément `<form>`. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * Élément `<form>` relié à la soumission du provider englobant.
 *
 * @param props - Attributs du formulaire et contenu.
 * @returns L'élément `<form>`.
 */
function FormElement(props: {
  label: string | undefined;
  id: string | undefined;
  sx: SxProps<Theme> | undefined;
  children: ReactNode;
}): ReactElement {
  const { submit } = useRHFFormContext();
  return (
    <Box
      component="form"
      noValidate
      id={props.id}
      aria-label={props.label}
      onSubmit={(event) => void submit(event)}
      sx={mergeSx({ display: "grid", gap: 2 }, props.sx)}
    >
      {props.children}
    </Box>
  );
}

/**
 * Formulaire react-hook-form relié au format d'erreur d'API : `RHFFormProvider` (contexte des
 * champs, mode, valeurs par défaut, brouillon) et l'élément `<form>` qui le soumet.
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
  label,
  id,
  sx,
  children,
  ...providerProps
}: IRHFFormProps<TValues, TOutput>): ReactElement {
  return (
    <RHFFormProvider {...providerProps}>
      <FormElement label={label} id={id} sx={sx}>
        {children}
      </FormElement>
    </RHFFormProvider>
  );
}
