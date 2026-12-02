import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type INumberFieldProps, NumberField } from "../number-field";

/**
 * Props de {@link CurrencyField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: ICurrencyFieldProps<ILoanForm> = { name: "deposit", label: "Caution" };
 * ```
 * @since 0.3.0
 */
export interface ICurrencyFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends Omit<INumberFieldProps<TValues, TName>, "unit" | "decimals"> {
  /** Symbole de la monnaie, affiché à la fin du champ. Par défaut : « € ». */
  symbol?: string | undefined;
  /** Nombre de décimales (arrondi à la sortie du champ). Par défaut 2. */
  decimals?: number | undefined;
}

/**
 * Champ de montant : `NumberField` avec le symbole de la monnaie, deux décimales et un minimum
 * de 0 par défaut. La valeur du formulaire est un `number` en unités (12,5 pour 12,50 €).
 *
 * À utiliser pour un prix, une caution, un plafond.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link ICurrencyFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <CurrencyField name="deposit" label="Caution" helperText="Rendue au retour du livre" />
 * ```
 * @since 0.3.0
 */
export function CurrencyField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: ICurrencyFieldProps<TValues, TName>,
): ReactElement {
  const { symbol = "€", decimals = 2, min = 0, ...numberProps } = props;
  return <NumberField {...numberProps} unit={symbol} decimals={decimals} min={min} />;
}
