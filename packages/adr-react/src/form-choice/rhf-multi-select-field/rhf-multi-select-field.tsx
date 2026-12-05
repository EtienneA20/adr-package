import { Box, Chip, MenuItem, TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf } from "../../form-shared";
import type { IFieldOption } from "../field-option";
import { findOption } from "../find-option";

/**
 * Props de {@link RHFMultiSelectField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```tsx
 * const props: IRHFMultiSelectFieldProps<IBookForm> = { name: "genres", label: "Genres", options: [] };
 * ```
 * @since 0.3.0
 */
export interface IRHFMultiSelectFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  /** Options proposées. */
  options: readonly IFieldOption<TValue>[];
}

/**
 * Valeurs choisies, dans l'ordre des options (valeurs inconnues ignorées).
 *
 * @param options - Options du champ.
 * @param value - Valeur du formulaire.
 * @returns Les valeurs des options choisies.
 */
function selectedValues<TValue extends string | number>(
  options: readonly IFieldOption<TValue>[],
  value: unknown,
): TValue[] {
  const values = Array.isArray(value) ? (value as unknown[]) : [];
  return options
    .filter((option) => values.some((item) => findOption([option], item)))
    .map((option) => option.value);
}

/**
 * Liste déroulante à choix multiple, valeurs choisies affichées en pastilles ; la valeur du
 * formulaire est un tableau (vide si rien n'est choisi), dans l'ordre des options.
 *
 * À utiliser pour plusieurs valeurs parmi une dizaine d'options connues. Moins :
 * `RHFCheckboxGroupField` (toutes visibles) ; valeurs libres : `RHFTagsField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @param props - Voir {@link IRHFMultiSelectFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFMultiSelectField name="genres" label="Genres" options={genreOptions} />
 * ```
 * @since 0.3.0
 */
export function RHFMultiSelectField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFMultiSelectFieldProps<TValues, TName, TValue>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { options } = fieldProps;
  const base = textFieldPropsOf(fieldProps, state, {
    value: selectedValues(options, state.field.value),
    onChange: (event) => {
      state.field.onChange(selectedValues(options, event.target.value));
    },
  });
  return (
    <TextField
      {...base}
      select
      slotProps={{
        ...base.slotProps,
        select: {
          multiple: true,
          renderValue: (selected) => (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
              {(selected as TValue[]).map((value) => (
                <Chip key={value} size="small" label={findOption(options, value)?.label} />
              ))}
            </Box>
          ),
        },
      }}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
