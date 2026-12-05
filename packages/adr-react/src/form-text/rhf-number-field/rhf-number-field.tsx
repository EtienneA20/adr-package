import { parseNumber } from "@etiennea20/adr-misc";
import { InputAdornment, TextField } from "@mui/material";
import type { ReactElement, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf, useTextBuffer } from "../../form-shared";

/**
 * Props de {@link RHFNumberField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFNumberFieldProps<IBookForm> = { name: "pageCount", label: "Pages", min: 1, decimals: 0 };
 * ```
 * @since 0.3.0
 */
export interface IRHFNumberFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Valeur minimale : une saisie inférieure est ramenée à ce minimum à la sortie du champ. */
  min?: number | undefined;
  /** Valeur maximale : une saisie supérieure est ramenée à ce maximum à la sortie du champ. */
  max?: number | undefined;
  /** Nombre maximal de décimales : la valeur est arrondie à la sortie du champ. */
  decimals?: number | undefined;
  /** Unité affichée à la fin du champ (« € », « % », « kg »). */
  unit?: ReactNode;
}

/**
 * Texte affiché pour une valeur : virgule décimale, aucun séparateur de milliers.
 *
 * @param value - Valeur du formulaire.
 * @returns Le texte.
 */
function toText(value: unknown): string {
  return typeof value === "number" && Number.isFinite(value) ? String(value).replace(".", ",") : "";
}

/**
 * Valeur d'une saisie : `null` si vide ou illisible.
 *
 * @param text - Texte saisi.
 * @returns Le nombre, ou `null`.
 */
function toValue(text: string): number | null {
  // Séparateur décimal en fin de saisie (« 4, » en cours de frappe) : la valeur est 4.
  return parseNumber(text.replace(/\s/g, "").replace(/[.,]$/, "")) ?? null;
}

/**
 * Ramène une valeur entre ses bornes et l'arrondit.
 *
 * @param value - Valeur saisie.
 * @param props - Bornes et décimales.
 * @returns La valeur ajustée.
 */
function adjust(
  value: number,
  props: { min?: number | undefined; max?: number | undefined; decimals?: number | undefined },
): number {
  const bounded = Math.min(Math.max(value, props.min ?? -Infinity), props.max ?? Infinity);
  if (props.decimals === undefined) return bounded;
  const factor = 10 ** props.decimals;
  return Math.round(bounded * factor) / factor;
}

/**
 * Champ numérique dont la valeur de formulaire est un `number` (ou `null` si vide) : saisie à
 * la française (virgule ou point, espaces ignorés), clavier décimal sur mobile, bornes et
 * arrondi appliqués à la sortie du champ, unité affichée.
 *
 * À utiliser pour une quantité, une mesure ou un montant (voir aussi `RHFCurrencyField`,
 * `RHFPercentField`). Le champ n'utilise pas `type="number"` : il accepte la virgule et ne change
 * pas la valeur à la molette de la souris.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFNumberFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFNumberField name="weight" label="Poids" unit="kg" min={0} decimals={2} />
 * ```
 * @since 0.3.0
 */
export function RHFNumberField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFNumberFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const buffer = useTextBuffer<number | null>(field.value ?? null, toText, toValue, field.onChange);
  const commit = (): void => {
    const value = field.value as number | null;
    if (value !== null && adjust(value, fieldProps) !== value)
      field.onChange(adjust(value, fieldProps));
    buffer.commit();
  };
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        value: buffer.text,
        onChange: (event) => {
          buffer.change(event.target.value);
        },
        onBlur: commit,
        htmlInput: { inputMode: fieldProps.decimals === 0 ? "numeric" : "decimal" },
        input:
          fieldProps.unit === undefined
            ? undefined
            : { endAdornment: <InputAdornment position="end">{fieldProps.unit}</InputAdornment> },
      })}
    />
  );
}
