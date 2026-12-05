import { Checkbox, FormControlLabel, FormGroup } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";
import type { IFieldOption } from "../field-option";
import { OptionLabel } from "../option-label";

/**
 * Props de {@link RHFCheckboxGroupField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```tsx
 * const props: IRHFCheckboxGroupFieldProps<IMemberForm> = { name: "channels", label: "Canaux", options: [] };
 * ```
 * @since 0.3.0
 */
export interface IRHFCheckboxGroupFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  /** Options proposées, une case chacune. */
  options: readonly IFieldOption<TValue>[];
  /** Cases sur une ligne plutôt qu'en colonne. */
  row?: boolean | undefined;
}

/**
 * Groupe de cases à cocher (`fieldset` nommé par le libellé) dont la valeur est le tableau des
 * options cochées, dans l'ordre des options.
 *
 * À utiliser pour plusieurs choix parmi peu d'options (jusqu'à 7 environ), toutes visibles. Plus
 * d'options : `RHFMultiSelectField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @param props - Voir {@link IRHFCheckboxGroupFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFCheckboxGroupField name="channels" label="Prévenir par" options={channelOptions} row />
 * ```
 * @since 0.3.0
 */
export function RHFCheckboxGroupField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFCheckboxGroupFieldProps<TValues, TName, TValue>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const selected = Array.isArray(field.value) ? (field.value as unknown[]) : [];
  const toggle = (value: TValue, checked: boolean): void => {
    const next = fieldProps.options
      .map((option) => option.value)
      .filter((item) => (item === value ? checked : selected.includes(item)));
    field.onChange(next);
  };
  return (
    <FieldControl base={fieldProps} state={state} variant="fieldset">
      <FormGroup row={fieldProps.row}>
        {fieldProps.options.map((option, index) => (
          <FormControlLabel
            key={option.value}
            label={<OptionLabel option={option} />}
            disabled={option.disabled}
            control={
              <Checkbox
                name={field.name}
                checked={selected.includes(option.value)}
                onChange={(_, checked) => {
                  toggle(option.value, checked);
                }}
                onBlur={field.onBlur}
                slotProps={{ input: { ref: index === 0 ? field.ref : undefined } }}
                readOnly={fieldProps.readOnly}
              />
            }
          />
        ))}
      </FormGroup>
    </FieldControl>
  );
}
