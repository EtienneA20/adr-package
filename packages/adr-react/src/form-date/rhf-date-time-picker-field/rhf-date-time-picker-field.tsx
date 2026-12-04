import { DateTimePicker } from "@mui/x-date-pickers";
import { type ReactElement, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { DateLocalizationProvider } from "../date-localization-provider";
import { fromDayjs, toDayjs } from "../date-value";
import { pickerTextField } from "../picker-text-field";

/**
 * Props de {@link RHFDateTimePickerField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFDateTimePickerFieldProps<IEventForm> = { name: "startsAt", label: "Début", disablePast: true };
 * ```
 * @since 0.3.0
 */
export interface IRHFDateTimePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Date et heure minimales (ISO 8601). */
  minDateTime?: string | undefined;
  /** Date et heure maximales (ISO 8601). */
  maxDateTime?: string | undefined;
  /** Interdit les instants passés. */
  disablePast?: boolean | undefined;
  /** Interdit les instants futurs. */
  disableFuture?: boolean | undefined;
  /** Pas des minutes proposées. Par défaut 1. */
  minutesStep?: number | undefined;
}

/**
 * Champ de date et heure (fuseau du navigateur) dont la valeur est le texte ISO 8601 avec
 * décalage horaire (`2026-01-31T10:00:00+01:00`), accepté par le contrat de liste ; `null` si
 * vide ou incomplet.
 *
 * À utiliser pour un instant précis (début d'un évènement, rendez-vous). Pour une date seule :
 * `RHFDatePickerField` (pas de décalage de jour selon le fuseau).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFDateTimePickerFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFDateTimePickerField name="startsAt" label="Début de la lecture publique" disablePast minutesStep={15} />
 * ```
 * @since 0.3.0
 */
export function RHFDateTimePickerField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
>(props: IRHFDateTimePickerFieldProps<TValues, TName>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const [pickerError, setPickerError] = useState<string | null>(null);
  return (
    <DateLocalizationProvider>
      <DateTimePicker
        label={fieldProps.label}
        value={toDayjs(state.field.value)}
        onChange={(date) => {
          state.field.onChange(fromDayjs(date));
        }}
        onError={setPickerError}
        minDateTime={toDayjs(fieldProps.minDateTime) ?? undefined}
        maxDateTime={toDayjs(fieldProps.maxDateTime) ?? undefined}
        disablePast={fieldProps.disablePast}
        disableFuture={fieldProps.disableFuture}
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
