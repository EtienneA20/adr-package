import { Checkbox, FormControl, FormControlLabel, FormHelperText } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";

/**
 * Props de {@link RHFCheckboxField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFCheckboxFieldProps<ISignUpForm> = { name: "terms", label: "J'accepte le règlement" };
 * ```
 * @since 0.3.0
 */
export type IRHFCheckboxFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;

/**
 * Case à cocher unique dont la valeur est un booléen, avec son libellé cliquable et son texte
 * d'aide (remplacé par l'erreur).
 *
 * À utiliser pour une acceptation ou une option à cocher, en particulier quand la case doit être
 * cochée pour envoyer (règle `z.literal(true)` dans le schéma). Pour un réglage appliqué
 * immédiatement : `RHFSwitchField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFCheckboxFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFCheckboxField name="terms" label="J'accepte le règlement de la bibliothèque" required />
 * ```
 * @since 0.3.0
 */
export function RHFCheckboxField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFCheckboxFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const { field, fieldState, helperText, inputId } = useFormField(fieldProps);
  return (
    <FormControl error={fieldState.invalid} required={fieldProps.required} sx={fieldProps.sx}>
      <FormControlLabel
        label={fieldProps.label}
        required={fieldProps.required}
        disabled={field.disabled}
        control={
          <Checkbox
            id={inputId}
            name={field.name}
            checked={field.value === true}
            onChange={(_, checked) => {
              field.onChange(checked);
            }}
            onBlur={field.onBlur}
            readOnly={fieldProps.readOnly}
            slotProps={{
              input: {
                ref: field.ref,
                "aria-describedby": helperText ? `${inputId}-helper` : undefined,
              },
            }}
          />
        }
      />
      {helperText ? <FormHelperText id={`${inputId}-helper`}>{helperText}</FormHelperText> : null}
    </FormControl>
  );
}
