import { formatPhoneNumber } from "@etiennea20/adr-misc";
import { TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf } from "../../form-shared";

/**
 * Props de {@link RHFPhoneField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFPhoneFieldProps<IMemberForm> = { name: "phone", label: "Téléphone" };
 * ```
 * @since 0.3.0
 */
export interface IRHFPhoneFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /**
   * Met en forme un numéro français à la sortie du champ (« 06 12 34 56 78 »,
   * « +33 6 12 34 56 78 ») ; un autre numéro est laissé tel quel. Par défaut `true`.
   */
  formatOnBlur?: boolean | undefined;
}

/**
 * Champ de numéro de téléphone : clavier numérique sur mobile, saisie automatique, et mise en
 * forme française par paires à la sortie du champ (`formatPhoneNumber` d'adr-misc).
 *
 * À utiliser pour un numéro de téléphone ; la validation reste celle du schéma (par exemple
 * `z.string().refine(isPhoneNumberFr)`).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFPhoneFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFPhoneField name="phone" label="Téléphone" helperText="Portable ou fixe" />
 * ```
 * @since 0.3.0
 */
export function RHFPhoneField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFPhoneFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const format = (): void => {
    if (fieldProps.formatOnBlur === false || typeof field.value !== "string") return;
    const formatted = formatPhoneNumber(field.value);
    if (formatted !== field.value) field.onChange(formatted);
  };
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        htmlInput: { autoComplete: "tel", inputMode: "tel" },
        onBlur: format,
      })}
      type="tel"
    />
  );
}
