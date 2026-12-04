import type { FieldPath, FieldValues } from "react-hook-form";

import type { IFieldBaseProps, IFormFieldState } from "../../form-core";
import { pickerErrorMessage } from "../picker-error";

/**
 * Props du champ de saisie d'un sélecteur de MUI X (`slotProps.textField`) : identifiant, nom,
 * obligatoire, erreur (du formulaire ou de la saisie) et texte d'aide.
 *
 * @param props - Props communes du champ.
 * @param state - État renvoyé par `useFormField`.
 * @param pickerError - Erreur de saisie signalée par le sélecteur (`onError`), ou `null`.
 * @returns Les props du champ de saisie.
 * @internal
 */
export function pickerTextField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFieldBaseProps<TValues, TName>,
  state: IFormFieldState<TValues, TName>,
  pickerError: string | null,
): Record<string, unknown> {
  const message = pickerErrorMessage(pickerError);
  return {
    id: state.inputId,
    name: state.field.name,
    required: props.required,
    fullWidth: props.fullWidth ?? true,
    size: props.size,
    variant: props.variant,
    sx: props.sx,
    onBlur: state.field.onBlur,
    error: state.fieldState.invalid || message !== undefined,
    helperText: message ?? state.helperText,
  };
}
