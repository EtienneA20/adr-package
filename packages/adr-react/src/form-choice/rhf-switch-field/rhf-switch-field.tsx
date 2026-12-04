import { Switch, FormControl, FormControlLabel, FormHelperText } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";

/**
 * Props de {@link RHFSwitchField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFSwitchFieldProps<IMemberForm> = { name: "reminders", label: "Rappels par e-mail" };
 * ```
 * @since 0.3.0
 */
export type IRHFSwitchFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;

/**
 * Interrupteur dont la valeur est un booléen, avec son libellé cliquable et son texte d'aide.
 *
 * À utiliser pour activer ou désactiver un réglage (« Recevoir les rappels par e-mail »). Pour
 * une acceptation qui conditionne l'envoi : `RHFCheckboxField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFSwitchFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFSwitchField name="reminders" label="Recevoir les rappels par e-mail" />
 * ```
 * @since 0.3.0
 */
export function RHFSwitchField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSwitchFieldProps<TValues, TName>,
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
          <Switch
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
