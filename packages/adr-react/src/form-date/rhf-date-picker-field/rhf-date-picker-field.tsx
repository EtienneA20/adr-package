import { DatePicker } from "@mui/x-date-pickers";
import { type ReactElement, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { DateLocalizationProvider } from "../date-localization-provider";
import { DATE_VALUE_FORMATS, fromDayjs, toDayjs } from "../date-value";
import { pickerTextField } from "../picker-text-field";

/**
 * Props de {@link RHFDatePickerField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFDatePickerFieldProps<IBookForm> = { name: "publishedAt", label: "Parution", disableFuture: true };
 * ```
 * @since 0.3.0
 */
export interface IRHFDatePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Date minimale (`AAAA-MM-JJ`). */
  minDate?: string | undefined;
  /** Date maximale (`AAAA-MM-JJ`). */
  maxDate?: string | undefined;
  /** Interdit les dates passées. */
  disablePast?: boolean | undefined;
  /** Interdit les dates futures (date de naissance, de parution). */
  disableFuture?: boolean | undefined;
  /** Vues du calendrier : `["year"]` pour une année, `["year", "month"]` pour un mois. */
  views?: readonly ("year" | "month" | "day")[] | undefined;
}

/**
 * Champ de date (saisie JJ/MM/AAAA au clavier ou calendrier) dont la valeur est le texte ISO
 * `AAAA-MM-JJ` du contrat de liste, ou `null` si vide ou incomplet. Les dates hors bornes ou
 * invalides sont signalées sous le champ pendant la saisie.
 *
 * À utiliser pour toute date sans heure (parution, naissance, échéance). En français, semaine
 * commençant le lundi, sans configuration (localisation incluse).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFDatePickerFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFDatePickerField name="publishedAt" label="Date de parution" disableFuture required />
 * ```
 * @since 0.3.0
 */
export function RHFDatePickerField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFDatePickerFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const [pickerError, setPickerError] = useState<string | null>(null);
  return (
    <DateLocalizationProvider>
      <DatePicker
        label={fieldProps.label}
        value={toDayjs(state.field.value)}
        onChange={(date) => {
          state.field.onChange(fromDayjs(date, DATE_VALUE_FORMATS.date));
        }}
        onError={setPickerError}
        minDate={toDayjs(fieldProps.minDate) ?? undefined}
        maxDate={toDayjs(fieldProps.maxDate) ?? undefined}
        disablePast={fieldProps.disablePast}
        disableFuture={fieldProps.disableFuture}
        views={fieldProps.views}
        disabled={state.field.disabled}
        readOnly={fieldProps.readOnly}
        inputRef={state.field.ref}
        slotProps={{ textField: pickerTextField(fieldProps, state, pickerError) }}
      />
    </DateLocalizationProvider>
  );
}
