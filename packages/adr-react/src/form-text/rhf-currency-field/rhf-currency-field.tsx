import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { useRHFFieldProps } from "../../form-core";
import { type IRHFNumberFieldProps, RHFNumberField } from "../rhf-number-field";

/**
 * Props de {@link RHFCurrencyField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFCurrencyFieldProps<ILoanForm> = { name: "deposit", label: "Caution" };
 * ```
 * @since 0.3.0
 */
export interface IRHFCurrencyFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends Omit<IRHFNumberFieldProps<TValues, TName>, "unit" | "decimals"> {
  /** Symbole de la monnaie, affiché à la fin du champ. Par défaut : « € ». */
  symbol?: string | undefined;
  /** Nombre de décimales (arrondi à la sortie du champ). Par défaut 2. */
  decimals?: number | undefined;
}

/**
 * Champ de montant : `RHFNumberField` avec le symbole de la monnaie, deux décimales et un minimum
 * de 0 par défaut. La valeur du formulaire est un `number` en unités (12,5 pour 12,50 €).
 *
 * À utiliser pour un prix, une caution, un plafond.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFCurrencyFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFCurrencyField name="deposit" label="Caution" helperText="Rendue au retour du livre" />
 * ```
 * @since 0.3.0
 */
export function RHFCurrencyField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFCurrencyFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const { symbol = "€", decimals = 2, min = 0, ...numberProps } = fieldProps;
  return <RHFNumberField {...numberProps} unit={symbol} decimals={decimals} min={min} />;
}
