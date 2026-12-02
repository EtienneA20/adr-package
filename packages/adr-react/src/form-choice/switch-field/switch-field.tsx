import { Switch, FormControl, FormControlLabel, FormHelperText } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField } from "../../form-core";

/**
 * Props de {@link SwitchField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: ISwitchFieldProps<IMemberForm> = { name: "reminders", label: "Rappels par e-mail" };
 * ```
 * @since 0.3.0
 */
export type ISwitchFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;

/**
 * Interrupteur dont la valeur est un booléen, avec son libellé cliquable et son texte d'aide.
 *
 * À utiliser pour activer ou désactiver un réglage (« Recevoir les rappels par e-mail »). Pour
 * une acceptation qui conditionne l'envoi : `CheckboxField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link ISwitchFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <SwitchField name="reminders" label="Recevoir les rappels par e-mail" />
 * ```
 * @since 0.3.0
 */
export function SwitchField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ISwitchFieldProps<TValues, TName>,
): ReactElement {
  const { field, fieldState, helperText, inputId } = useFormField(props);
  return (
    <FormControl error={fieldState.invalid} required={props.required} sx={props.sx}>
      <FormControlLabel
        label={props.label}
        required={props.required}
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
            readOnly={props.readOnly}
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
