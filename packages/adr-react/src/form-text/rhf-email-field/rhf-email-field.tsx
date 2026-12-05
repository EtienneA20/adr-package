import { TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf, textOf } from "../../form-shared";

/**
 * Props de {@link RHFEmailField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFEmailFieldProps<IMemberForm> = { name: "email", label: "Adresse e-mail" };
 * ```
 * @since 0.3.0
 */
export interface IRHFEmailFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Indice de saisie automatique. Par défaut : `email` (`username` pour un identifiant). */
  autoComplete?: string | undefined;
}

/**
 * Champ d'adresse e-mail : clavier adapté sur mobile, saisie automatique, sans correction
 * orthographique, espaces retirés en début et fin à la sortie du champ.
 *
 * À utiliser pour toute adresse e-mail ; la validation reste celle du schéma (`z.email()`, ou
 * `isEmail` d'adr-misc).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFEmailFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFEmailField name="email" label="Adresse e-mail" required />
 * ```
 * @since 0.3.0
 */
export function RHFEmailField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFEmailFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        htmlInput: { autoComplete: fieldProps.autoComplete ?? "email", spellCheck: false },
        onBlur: () => {
          const value = textOf(field.value);
          if (value.trim() !== value) field.onChange(value.trim());
        },
      })}
      type="email"
    />
  );
}
