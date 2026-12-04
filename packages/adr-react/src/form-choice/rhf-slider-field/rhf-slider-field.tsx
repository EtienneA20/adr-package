import { Box, Slider } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";

/**
 * Props de {@link RHFSliderField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFSliderFieldProps<IFilters> = { name: "maxPages", label: "Pages au plus", min: 0, max: 1000 };
 * ```
 * @since 0.3.0
 */
export interface IRHFSliderFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Valeur minimale. Par défaut 0. */
  min?: number | undefined;
  /** Valeur maximale. Par défaut 100. */
  max?: number | undefined;
  /** Pas entre deux valeurs. Par défaut 1. */
  step?: number | undefined;
  /** Graduations : `true` pour une par pas, ou une liste de valeurs avec un libellé facultatif. */
  marks?: boolean | readonly { value: number; label?: string }[] | undefined;
  /**
   * Texte d'une valeur, affiché dans la bulle et lu par les lecteurs d'écran (« 300 pages »).
   * Par défaut : le nombre.
   */
  formatValue?: ((value: number) => string) | undefined;
}

/**
 * Curseur d'une valeur numérique entre deux bornes, avec la valeur affichée dans une bulle et
 * annoncée en texte (`aria-valuetext`), relié à react-hook-form.
 *
 * À utiliser quand une valeur approximative suffit et que les bornes sont connues (note,
 * volume, seuil). Pour une valeur précise : `RHFNumberField` ; pour un intervalle :
 * `RHFRangeSliderField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFSliderFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFSliderField name="maxPages" label="Pages au plus" max={1000} step={50} formatValue={(v) => `${v} pages`} />
 * ```
 * @since 0.3.0
 */
export function RHFSliderField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSliderFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  // Référence isolée : la règle react-hooks/refs traiterait sinon tout `field` comme une ref.
  const { ref: fieldRef } = field;
  const min = fieldProps.min ?? 0;
  const format = fieldProps.formatValue ?? String;
  return (
    <FieldControl base={fieldProps} state={state} variant="label">
      <Box sx={{ px: 1 }}>
        <Slider
          name={field.name}
          value={typeof field.value === "number" ? field.value : min}
          min={min}
          max={fieldProps.max ?? 100}
          step={fieldProps.step ?? 1}
          marks={fieldProps.marks}
          valueLabelDisplay="auto"
          valueLabelFormat={format}
          getAriaValueText={format}
          aria-labelledby={`${state.inputId}-label`}
          disabled={field.disabled}
          onChange={(_, value) => {
            if (fieldProps.readOnly !== true) field.onChange(value);
          }}
          onBlur={field.onBlur}
          ref={fieldRef}
        />
      </Box>
    </FieldControl>
  );
}
