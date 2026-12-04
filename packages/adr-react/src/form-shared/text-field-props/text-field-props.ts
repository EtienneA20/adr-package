import type { TextFieldProps } from "@mui/material";
import type { FieldPath, FieldValues } from "react-hook-form";

import type { IFieldBaseProps, IFormFieldState } from "../../form-core";
import { textOf } from "../text-of";

/**
 * Ajustements d'un champ texte particulier (type de clavier, saisie tampon…).
 *
 * @internal
 */
export interface ITextFieldOverrides {
  /** Attributs de l'élément `<input>` (`inputMode`, `autoComplete`, `maxLength`…). */
  htmlInput?: Record<string, unknown> | undefined;
  /** Props du composant d'entrée MUI (`startAdornment`, `endAdornment`). */
  input?: Record<string, unknown> | undefined;
  /** Valeur affichée, quand elle diffère de la valeur du formulaire (nombre, texte formaté). */
  value?: unknown;
  /** Gestionnaire de saisie, quand la valeur du formulaire n'est pas le texte saisi. */
  onChange?: TextFieldProps["onChange"];
  /** Gestionnaire de sortie du champ, appelé avant celui de react-hook-form. */
  onBlur?: (() => void) | undefined;
  /** Texte sous le champ, à la place du texte d'aide ou de l'erreur. */
  helperText?: TextFieldProps["helperText"];
}

/**
 * Props du `TextField` de MUI pour un champ du package : valeur et gestionnaires de
 * react-hook-form, erreur à la place du texte d'aide, obligatoire, lecture seule, désactivation.
 *
 * @param props - Props communes du champ.
 * @param state - État renvoyé par `useFormField`.
 * @param overrides - Ajustements propres au champ.
 * @returns Les props à passer au `TextField`.
 * @internal
 */
export function textFieldPropsOf<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFieldBaseProps<TValues, TName>,
  state: IFormFieldState<TValues, TName>,
  overrides: ITextFieldOverrides = {},
): TextFieldProps {
  const { field, fieldState } = state;
  return {
    id: state.inputId,
    name: field.name,
    label: props.label,
    value: overrides.value ?? textOf(field.value),
    onChange: overrides.onChange ?? field.onChange,
    onBlur: () => {
      overrides.onBlur?.();
      field.onBlur();
    },
    inputRef: field.ref,
    error: fieldState.invalid,
    helperText: overrides.helperText ?? state.helperText,
    required: props.required,
    disabled: field.disabled,
    fullWidth: props.fullWidth ?? true,
    size: props.size,
    variant: props.variant,
    placeholder: props.placeholder,
    sx: props.sx,
    slotProps: {
      htmlInput: { readOnly: props.readOnly, ...overrides.htmlInput },
      input: overrides.input,
    },
  };
}
