import { Box, Slider } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";

/**
 * Props de {@link RHFRangeSliderField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFRangeSliderFieldProps<IFilters> = { name: "years", label: "Parution", min: 1800, max: 2026 };
 * ```
 * @since 0.3.0
 */
export interface IRHFRangeSliderFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Valeur minimale. Par défaut 0. */
  min?: number | undefined;
  /** Valeur maximale. Par défaut 100. */
  max?: number | undefined;
  /** Pas entre deux valeurs. Par défaut 1. */
  step?: number | undefined;
  /** Écart minimal entre les deux bornes choisies. Par défaut 0. */
  minDistance?: number | undefined;
  /** Texte d'une valeur (bulle et lecteurs d'écran). Par défaut : le nombre. */
  formatValue?: ((value: number) => string) | undefined;
  /** Noms accessibles des deux poignées. Par défaut : « Minimum » et « Maximum ». */
  thumbLabels?: readonly [string, string] | undefined;
}

/**
 * Intervalle valide : deux nombres, sinon les bornes.
 *
 * @param value - Valeur du formulaire.
 * @param min - Borne minimale.
 * @param max - Borne maximale.
 * @returns L'intervalle.
 */
function rangeOf(value: unknown, min: number, max: number): [number, number] {
  if (Array.isArray(value) && typeof value[0] === "number" && typeof value[1] === "number") {
    return [value[0], value[1]];
  }
  return [min, max];
}

/**
 * Garde l'écart minimal entre les poignées : la poignée déplacée pousse l'autre, dans les bornes.
 *
 * @param value - Intervalle proposé par le curseur.
 * @param activeThumb - Poignée déplacée (0 : minimum, 1 : maximum).
 * @param gap - Écart minimal.
 * @param bounds - Bornes du curseur.
 * @returns L'intervalle à enregistrer.
 */
function keepDistance(
  value: readonly number[],
  activeThumb: number,
  gap: number,
  bounds: readonly [number, number],
): [number, number] {
  const [start = bounds[0], end = bounds[1]] = value;
  if (end - start >= gap) return [start, end];
  if (activeThumb === 0) {
    const clamped = Math.min(start, bounds[1] - gap);
    return [clamped, clamped + gap];
  }
  const clamped = Math.max(end, bounds[0] + gap);
  return [clamped - gap, clamped];
}

/**
 * Curseur à deux poignées dont la valeur est un intervalle `[minimum, maximum]` (les poignées ne
 * se croisent pas, avec un écart minimal facultatif), chaque poignée ayant son nom accessible.
 *
 * À utiliser pour un filtre d'intervalle aux bornes connues (prix, années, pages).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFRangeSliderFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFRangeSliderField name="years" label="Années de parution" min={1800} max={2026} minDistance={10} />
 * ```
 * @since 0.3.0
 */
export function RHFRangeSliderField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFRangeSliderFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  // Référence isolée : la règle react-hooks/refs traiterait sinon tout `field` comme une ref.
  const { ref: fieldRef } = field;
  const min = fieldProps.min ?? 0;
  const max = fieldProps.max ?? 100;
  const format = fieldProps.formatValue ?? String;
  const [startLabel, endLabel] = fieldProps.thumbLabels ?? ["Minimum", "Maximum"];
  return (
    <FieldControl base={fieldProps} state={state} variant="label">
      <Box sx={{ px: 1 }}>
        <Slider
          name={field.name}
          value={rangeOf(field.value, min, max)}
          min={min}
          max={max}
          step={fieldProps.step ?? 1}
          disableSwap
          valueLabelDisplay="auto"
          valueLabelFormat={format}
          getAriaValueText={format}
          getAriaLabel={(index) => (index === 0 ? startLabel : endLabel)}
          disabled={field.disabled}
          onChange={(_, value, activeThumb) => {
            if (fieldProps.readOnly !== true) {
              field.onChange(
                keepDistance(value, activeThumb, fieldProps.minDistance ?? 0, [min, max]),
              );
            }
          }}
          onBlur={field.onBlur}
          ref={fieldRef}
        />
      </Box>
    </FieldControl>
  );
}
