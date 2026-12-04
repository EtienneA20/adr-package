import { TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf, textOf, useTextBuffer } from "../../form-shared";

/**
 * Props de {@link RHFFormattedTextField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFFormattedTextFieldProps<IForm> = {
 *   name: "isbn",
 *   label: "ISBN",
 *   parse: (text) => text.replace(/[^\dX]/gi, ""),
 *   format: (value) => value,
 * };
 * ```
 * @since 0.3.0
 */
export interface IRHFFormattedTextFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Valeur enregistrée pour un texte saisi (sans les espaces de présentation, en majuscules…). */
  parse: (text: string) => string;
  /** Texte affiché pour une valeur enregistrée, appliqué à la sortie du champ. */
  format: (value: string) => string;
  /** Clavier virtuel proposé sur mobile. */
  inputMode?: "text" | "numeric" | "decimal" | "tel" | undefined;
  /** Indice de saisie automatique du navigateur. */
  autoComplete?: string | undefined;
  /** Nombre maximal de caractères du texte affiché. */
  maxLength?: number | undefined;
}

/**
 * Champ dont la valeur enregistrée diffère du texte affiché : la saisie est libre (pas de saut
 * du curseur), la valeur est extraite à chaque frappe par `parse`, et le texte est remis en
 * forme par `format` à la sortie du champ.
 *
 * À utiliser pour un identifiant à présentation fixe (ISBN, numéro de dossier, plaque) ;
 * `RHFSiretField`, `RHFIbanField` et `RHFPostalCodeField` en sont des exemples prêts à l'emploi.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFFormattedTextFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFFormattedTextField
 *   name="reference"
 *   label="Référence"
 *   parse={(text) => text.replace(/\W/g, "").toUpperCase()}
 *   format={(value) => value.replace(/(.{4})(?=.)/g, "$1-")}
 * />
 * ```
 * @since 0.3.0
 */
export function RHFFormattedTextField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
>(props: IRHFFormattedTextFieldProps<TValues, TName>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const buffer = useTextBuffer<string>(
    textOf(field.value),
    fieldProps.format,
    fieldProps.parse,
    field.onChange,
  );
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        value: buffer.text,
        onChange: (event) => {
          buffer.change(event.target.value);
        },
        onBlur: buffer.commit,
        htmlInput: {
          inputMode: fieldProps.inputMode,
          autoComplete: fieldProps.autoComplete,
          maxLength: fieldProps.maxLength,
          spellCheck: false,
        },
      })}
    />
  );
}
