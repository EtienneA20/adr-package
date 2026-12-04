import type { SxProps, Theme } from "@mui/material/styles";
import { type ReactNode, useEffect, useId } from "react";
import {
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
  type UseControllerProps,
  useController,
} from "react-hook-form";

import { useRHFFormContext } from "../use-rhf-form-context";

/**
 * Props communes à tous les champs de formulaire du package (`RHFTextField`,
 * `RHFSelectField`…).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ dans les valeurs (`"title"`, `"items.0.label"`).
 * @example
 * ```ts
 * const props: IFieldBaseProps<IBookForm, "title"> = { name: "title", label: "Titre" };
 * ```
 * @since 0.3.0
 */
export interface IFieldBaseProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> {
  /** Chemin du champ dans les valeurs du formulaire. */
  name: TName;
  /** Libellé visible, qui est aussi le nom accessible du champ. */
  label: ReactNode;
  /**
   * Contrôle du formulaire (`form.control`). Facultatif dans un `RHFForm` ou un `FormProvider` :
   * celui du contexte est utilisé.
   */
  control?: Control<TValues> | undefined;
  /** Texte d'aide sous le champ, remplacé par le message d'erreur quand il y en a une. */
  helperText?: ReactNode;
  /** Exemple de saisie affiché dans le champ vide (jamais à la place du libellé). */
  placeholder?: string | undefined;
  /** Marque le champ comme obligatoire (astérisque et `aria-required`) ; la règle vient du schéma. */
  required?: boolean | undefined;
  /** Désactive le champ (sa valeur n'est alors pas soumise, comme le fait react-hook-form). */
  disabled?: boolean | undefined;
  /** Rend le champ non modifiable, tout en gardant sa valeur soumise et sélectionnable. */
  readOnly?: boolean | undefined;
  /** Règles de validation react-hook-form, quand le formulaire n'a pas de schéma. */
  rules?: UseControllerProps<TValues, TName>["rules"];
  /** Identifiant HTML du contrôle. Par défaut : généré. */
  id?: string | undefined;
  /** Occupe toute la largeur disponible. Par défaut `true`. */
  fullWidth?: boolean | undefined;
  /** Taille MUI du champ. */
  size?: "small" | "medium" | undefined;
  /** Variante MUI des champs de saisie (texte, listes, dates). */
  variant?: "outlined" | "filled" | "standard" | undefined;
  /** Styles MUI du champ. */
  sx?: SxProps<Theme> | undefined;
}

/**
 * État d'un champ renvoyé par {@link useFormField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```ts
 * const { field, errorMessage }: IFormFieldState<IBookForm, "title"> = useFormField(props);
 * ```
 * @since 0.3.0
 */
export interface IFormFieldState<TValues extends FieldValues, TName extends FieldPath<TValues>> {
  /** Valeur et gestionnaires à brancher sur le contrôle (`value`, `onChange`, `onBlur`, `ref`). */
  field: ControllerRenderProps<TValues, TName>;
  /** État de validation du champ (`invalid`, `isTouched`, `isDirty`, `error`). */
  fieldState: ControllerFieldState;
  /** Message d'erreur courant, s'il y en a un. */
  errorMessage: string | undefined;
  /** Texte à afficher sous le champ : l'erreur, sinon le texte d'aide. */
  helperText: ReactNode;
  /** Identifiant HTML du contrôle (fourni ou généré). */
  inputId: string;
}

/**
 * Relie un contrôle personnalisé à react-hook-form avec les conventions des champs du package :
 * erreur à la place du texte d'aide, identifiant stable, désactivation propagée (prop ou
 * `fieldDefaults` du formulaire), libellé enregistré pour le résumé `RHFError`.
 *
 * À utiliser pour écrire un champ qui n'existe pas dans le package (sélecteur métier, éditeur)
 * en gardant le même comportement que les autres : il suffit de brancher `field` sur le contrôle
 * et `helperText` sous lui. Appeler d'abord `useRHFFieldProps` pour suivre aussi les autres
 * valeurs par défaut et le mode du formulaire.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Props communes du champ.
 * @returns L'état du champ.
 * @example
 * ```tsx
 * function IsbnField(props: IFieldBaseProps<IBookForm, "isbn">) {
 *   const { field, helperText, errorMessage, inputId } = useFormField(props);
 *   return <TextField {...field} id={inputId} label={props.label} error={!!errorMessage} helperText={helperText} />;
 * }
 * ```
 * @since 0.3.0
 */
export function useFormField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFieldBaseProps<TValues, TName>,
): IFormFieldState<TValues, TName> {
  const { name, label, control, rules, helperText, id } = props;
  const { fieldDefaults, registerField } = useRHFFormContext();
  const disabled = props.disabled ?? fieldDefaults.disabled;
  const generatedId = useId();
  const { field, fieldState } = useController({ name, control, rules, disabled });
  useEffect(
    () => (typeof label === "string" ? registerField(name, label) : undefined),
    [registerField, name, label],
  );
  const errorMessage = fieldState.error?.message;
  return {
    field,
    fieldState,
    errorMessage,
    helperText: errorMessage ?? helperText,
    inputId: id ?? generatedId,
  };
}
