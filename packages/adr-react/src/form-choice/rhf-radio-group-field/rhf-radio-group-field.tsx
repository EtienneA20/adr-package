import { FormControlLabel, Radio, RadioGroup } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";
import type { IFieldOption } from "../field-option";
import { findOption } from "../find-option";
import { OptionLabel } from "../option-label";

/**
 * Props de {@link RHFRadioGroupField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```tsx
 * const props: IRHFRadioGroupFieldProps<ILoanForm> = { name: "duration", label: "Durée", options: [] };
 * ```
 * @since 0.3.0
 */
export interface IRHFRadioGroupFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  /** Options proposées, un bouton radio chacune. */
  options: readonly IFieldOption<TValue>[];
  /** Boutons sur une ligne plutôt qu'en colonne. */
  row?: boolean | undefined;
}

/**
 * Groupe de boutons radio (`fieldset` nommé par le libellé, navigation aux flèches) dont la
 * valeur est celle de l'option choisie (type texte ou nombre conservé), `null` sans choix.
 *
 * À utiliser pour un choix parmi peu d'options (2 à 6) qu'il faut voir toutes, avec une
 * précision éventuelle sous chacune. Plus d'options : `RHFSelectField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @param props - Voir {@link IRHFRadioGroupFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFRadioGroupField
 *   name="duration"
 *   label="Durée du prêt"
 *   options={[{ value: 14, label: "2 semaines" }, { value: 28, label: "4 semaines" }]}
 * />
 * ```
 * @since 0.3.0
 */
export function RHFRadioGroupField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFRadioGroupFieldProps<TValues, TName, TValue>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const current = findOption(fieldProps.options, field.value);
  return (
    <FieldControl base={fieldProps} state={state} variant="fieldset">
      <RadioGroup
        name={field.name}
        row={fieldProps.row}
        value={current === undefined ? "" : String(current.value)}
        onChange={(event) => {
          if (fieldProps.readOnly !== true)
            field.onChange(findOption(fieldProps.options, event.target.value)?.value ?? null);
        }}
        onBlur={field.onBlur}
      >
        {fieldProps.options.map((option, index) => (
          <FormControlLabel
            key={option.value}
            value={String(option.value)}
            label={<OptionLabel option={option} />}
            disabled={option.disabled}
            control={<Radio slotProps={{ input: { ref: index === 0 ? field.ref : undefined } }} />}
          />
        ))}
      </RadioGroup>
    </FieldControl>
  );
}
