import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { useRHFFieldProps } from "../../form-core";
import { type IRHFNumberFieldProps, RHFNumberField } from "../rhf-number-field";

/**
 * Props de {@link RHFPercentField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFPercentFieldProps<IDiscountForm> = { name: "rate", label: "Remise" };
 * ```
 * @since 0.3.0
 */
export type IRHFPercentFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = Omit<IRHFNumberFieldProps<TValues, TName>, "unit">;

/**
 * Champ de pourcentage : `RHFNumberField` avec l'unité « % », borné entre 0 et 100 par défaut. La
 * valeur du formulaire est le pourcentage lui-même (12,5 pour 12,5 %), pas une fraction.
 *
 * À utiliser pour un taux, une remise, une part.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFPercentFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFPercentField name="rate" label="Remise" decimals={1} />
 * ```
 * @since 0.3.0
 */
export function RHFPercentField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFPercentFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const { min = 0, max = 100, ...numberProps } = fieldProps;
  return <RHFNumberField {...numberProps} unit="%" min={min} max={max} />;
}
