import { InputAdornment, TextField } from "@mui/material";
import type { ReactElement, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { helperWithCounter, textFieldPropsOf, textOf } from "../../form-shared";

/**
 * Props de {@link RHFTextField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFTextFieldProps<IBookForm> = { name: "title", label: "Titre", maxLength: 200 };
 * ```
 * @since 0.3.0
 */
export interface IRHFTextFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Nombre maximal de caractères (attribut `maxlength`). */
  maxLength?: number | undefined;
  /** Affiche le compteur « n / maxLength » sous le champ (avec `maxLength`). */
  showCounter?: boolean | undefined;
  /** Indice de saisie automatique du navigateur (`name`, `organization`, `street-address`…). */
  autoComplete?: string | undefined;
  /** Clavier virtuel proposé sur mobile. */
  inputMode?: "text" | "numeric" | "decimal" | "tel" | "email" | "url" | "search" | undefined;
  /** Contenu au début du champ (unité, préfixe, icône décorative). */
  startAdornment?: ReactNode;
  /** Contenu à la fin du champ (unité, suffixe, bouton). */
  endAdornment?: ReactNode;
}

/**
 * Props `input` du `TextField` pour des contenus au début et à la fin du champ.
 *
 * @param start - Contenu au début.
 * @param end - Contenu à la fin.
 * @returns Les props, ou `undefined` sans contenu.
 */
function adornments(start: ReactNode, end: ReactNode): Record<string, ReactNode> | undefined {
  if (start === undefined && end === undefined) return undefined;
  return {
    startAdornment:
      start === undefined ? undefined : <InputAdornment position="start">{start}</InputAdornment>,
    endAdornment:
      end === undefined ? undefined : <InputAdornment position="end">{end}</InputAdornment>,
  };
}

/**
 * Champ de texte sur une ligne relié à react-hook-form : libellé, texte d'aide remplacé par
 * l'erreur (du schéma ou du serveur), obligatoire, lecture seule, compteur de caractères.
 *
 * À utiliser pour toute saisie libre courte (titre, nom, référence). Pour un texte long :
 * `RHFTextAreaField` ; pour un format précis : `RHFEmailField`, `RHFPhoneField`, `RHFFormattedTextField`…
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFTextFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFTextField name="title" label="Titre" required maxLength={200} showCounter />
 * ```
 * @since 0.3.0
 */
export function RHFTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTextFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { maxLength, showCounter, autoComplete, inputMode } = fieldProps;
  const length = textOf(state.field.value).length;
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        htmlInput: { maxLength, autoComplete, inputMode },
        input: adornments(fieldProps.startAdornment, fieldProps.endAdornment),
        helperText:
          showCounter && maxLength !== undefined
            ? helperWithCounter(state.helperText, length, maxLength)
            : undefined,
      })}
    />
  );
}
