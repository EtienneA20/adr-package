import { Stack } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import type { Dayjs } from "dayjs";
import { type ReactElement, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";
import { DateLocalizationProvider } from "../date-localization-provider";
import { DATE_VALUE_FORMATS, fromDayjs, toDayjs } from "../date-value";
import { pickerErrorMessage } from "../picker-error";

/**
 * Intervalle de dates d'un {@link RHFDateRangePickerField} (texte `AAAA-MM-JJ` ou `null`).
 *
 * @example
 * ```ts
 * const period: IDateRange = { start: "2026-07-01", end: "2026-08-31" };
 * ```
 * @since 0.3.0
 */
export interface IDateRange {
  /** Date de début, incluse. */
  start: string | null;
  /** Date de fin, incluse. */
  end: string | null;
}

/**
 * Props de {@link RHFDateRangePickerField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFDateRangePickerFieldProps<IFilters> = { name: "period", label: "Période" };
 * ```
 * @since 0.3.0
 */
export interface IRHFDateRangePickerFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Libellé de la date de début. Par défaut : « Du ». */
  startLabel?: string | undefined;
  /** Libellé de la date de fin. Par défaut : « Au ». */
  endLabel?: string | undefined;
  /** Date minimale (`AAAA-MM-JJ`). */
  minDate?: string | undefined;
  /** Date maximale (`AAAA-MM-JJ`). */
  maxDate?: string | undefined;
}

/**
 * Intervalle lu dans la valeur du formulaire.
 *
 * @param value - Valeur du formulaire.
 * @returns L'intervalle, bornes à `null` si absentes.
 */
function rangeOf(value: unknown): IDateRange {
  const range = (value ?? {}) as Partial<IDateRange>;
  return { start: range.start ?? null, end: range.end ?? null };
}

/**
 * Libellés et bornes des deux sélecteurs : la fin ne précède pas le début, le début ne suit pas
 * la fin.
 *
 * @param props - Libellés et bornes du champ.
 * @param range - Intervalle courant.
 * @returns Les libellés et les bornes (Dayjs) de chaque sélecteur.
 */
function rangeView(
  props: {
    startLabel?: string | undefined;
    endLabel?: string | undefined;
    minDate?: string | undefined;
    maxDate?: string | undefined;
  },
  range: IDateRange,
): {
  startLabel: string;
  endLabel: string;
  startMin?: Dayjs;
  startMax?: Dayjs;
  endMin?: Dayjs;
  endMax?: Dayjs;
} {
  return {
    startLabel: props.startLabel ?? "Du",
    endLabel: props.endLabel ?? "Au",
    startMin: toDayjs(props.minDate) ?? undefined,
    startMax: toDayjs(range.end ?? props.maxDate) ?? undefined,
    endMin: toDayjs(range.start ?? props.minDate) ?? undefined,
    endMax: toDayjs(props.maxDate) ?? undefined,
  };
}

/**
 * Intervalle de deux dates (groupe « Du … Au … ») dont la valeur est `{ start, end }` au format
 * `AAAA-MM-JJ` : la fin ne peut pas précéder le début. Construit avec deux sélecteurs de date
 * (le sélecteur d'intervalle de MUI X est sous licence payante).
 *
 * À utiliser pour une période (filtre de liste « parus entre », congés, réservation). La
 * conversion vers l'opérateur `between` du contrat de liste se fait à la soumission.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFDateRangePickerFieldProps}.
 * @returns Le groupe de deux champs.
 * @example
 * ```tsx
 * <RHFDateRangePickerField name="period" label="Période de prêt" startLabel="Emprunté le" endLabel="Rendu le" />
 * ```
 * @since 0.3.0
 */
export function RHFDateRangePickerField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
>(props: IRHFDateRangePickerFieldProps<TValues, TName>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const range = rangeOf(field.value);
  const view = rangeView(fieldProps, range);
  const [errors, setErrors] = useState<[string | null, string | null]>([null, null]);
  const message = pickerErrorMessage(errors[0] ?? errors[1]);
  const helperText = message ?? state.helperText;
  const update = (key: keyof IDateRange) => (date: Parameters<typeof fromDayjs>[0]) => {
    field.onChange({ ...range, [key]: fromDayjs(date, DATE_VALUE_FORMATS.date) });
  };
  const common = { disabled: field.disabled, readOnly: fieldProps.readOnly, onClose: field.onBlur };
  const textField = {
    size: fieldProps.size,
    fullWidth: true,
    error: state.fieldState.invalid || message !== undefined,
  };
  return (
    <FieldControl base={fieldProps} state={{ ...state, helperText }} variant="fieldset">
      <DateLocalizationProvider>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 1 }}>
          <DatePicker
            {...common}
            label={view.startLabel}
            value={toDayjs(range.start)}
            onChange={update("start")}
            onError={(reason) => {
              setErrors([reason, errors[1]]);
            }}
            minDate={view.startMin}
            maxDate={view.startMax}
            inputRef={field.ref}
            slotProps={{ textField: { ...textField, id: `${state.inputId}-start` } }}
          />
          <DatePicker
            {...common}
            label={view.endLabel}
            value={toDayjs(range.end)}
            onChange={update("end")}
            onError={(reason) => {
              setErrors([errors[0], reason]);
            }}
            minDate={view.endMin}
            maxDate={view.endMax}
            slotProps={{ textField }}
          />
        </Stack>
      </DateLocalizationProvider>
    </FieldControl>
  );
}
