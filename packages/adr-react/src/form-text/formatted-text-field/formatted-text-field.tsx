import { TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField } from "../../form-core";
import { textFieldPropsOf, textOf, useTextBuffer } from "../../form-shared";

/**
 * Props de {@link FormattedTextField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IFormattedTextFieldProps<IForm> = {
 *   name: "isbn",
 *   label: "ISBN",
 *   parse: (text) => text.replace(/[^\dX]/gi, ""),
 *   format: (value) => value,
 * };
 * ```
 * @since 0.3.0
 */
export interface IFormattedTextFieldProps<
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
 * `SiretField`, `IbanField` et `PostalCodeField` en sont des exemples prêts à l'emploi.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IFormattedTextFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <FormattedTextField
 *   name="reference"
 *   label="Référence"
 *   parse={(text) => text.replace(/\W/g, "").toUpperCase()}
 *   format={(value) => value.replace(/(.{4})(?=.)/g, "$1-")}
 * />
 * ```
 * @since 0.3.0
 */
export function FormattedTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFormattedTextFieldProps<TValues, TName>,
): ReactElement {
  const state = useFormField(props);
  const { field } = state;
  const buffer = useTextBuffer<string>(
    textOf(field.value),
    props.format,
    props.parse,
    field.onChange,
  );
  return (
    <TextField
      {...textFieldPropsOf(props, state, {
        value: buffer.text,
        onChange: (event) => {
          buffer.change(event.target.value);
        },
        onBlur: buffer.commit,
        htmlInput: {
          inputMode: props.inputMode,
          autoComplete: props.autoComplete,
          maxLength: props.maxLength,
          spellCheck: false,
        },
      })}
    />
  );
}
