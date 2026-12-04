import { TimePicker } from "@mui/x-date-pickers";
import { type ReactElement, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { DateLocalizationProvider } from "../date-localization-provider";
import { DATE_VALUE_FORMATS, fromDayjs, toDayjs } from "../date-value";
import { pickerTextField } from "../picker-text-field";

/**
 * Props de {@link RHFTimePickerField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFTimePickerFieldProps<IOpeningForm> = { name: "opensAt", label: "Ouverture", minutesStep: 15 };
 * ```
 * @since 0.3.0
 */
export interface IRHFTimePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Heure minimale (`HH:mm`). */
  minTime?: string | undefined;
  /** Heure maximale (`HH:mm`). */
  maxTime?: string | undefined;
  /** Pas des minutes proposées (`15` : 00, 15, 30, 45). Par défaut 1. */
  minutesStep?: number | undefined;
}

/**
 * Champ d'heure sur 24 heures (saisie au clavier ou liste) dont la valeur est le texte `HH:mm`,
 * ou `null` si vide ou incomplet.
 *
 * À utiliser pour une heure sans date (horaire d'ouverture, créneau quotidien).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFTimePickerFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFTimePickerField name="opensAt" label="Ouverture" minTime="08:00" maxTime="20:00" minutesStep={15} />
 * ```
 * @since 0.3.0
 */
export function RHFTimePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTimePickerFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const [pickerError, setPickerError] = useState<string | null>(null);
  return (
    <DateLocalizationProvider>
      <TimePicker
        label={fieldProps.label}
        value={toDayjs(state.field.value, DATE_VALUE_FORMATS.time)}
        onChange={(time) => {
          state.field.onChange(fromDayjs(time, DATE_VALUE_FORMATS.time));
        }}
        onError={setPickerError}
        minTime={toDayjs(fieldProps.minTime, DATE_VALUE_FORMATS.time) ?? undefined}
        maxTime={toDayjs(fieldProps.maxTime, DATE_VALUE_FORMATS.time) ?? undefined}
        minutesStep={fieldProps.minutesStep}
        ampm={false}
        disabled={state.field.disabled}
        readOnly={fieldProps.readOnly}
        inputRef={state.field.ref}
        slotProps={{ textField: pickerTextField(fieldProps, state, pickerError) }}
      />
    </DateLocalizationProvider>
  );
}
