import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type INumberFieldProps, NumberField } from "../number-field";

/**
 * Props de {@link PercentField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IPercentFieldProps<IDiscountForm> = { name: "rate", label: "Remise" };
 * ```
 * @since 0.3.0
 */
export type IPercentFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = Omit<INumberFieldProps<TValues, TName>, "unit">;

/**
 * Champ de pourcentage : `NumberField` avec l'unité « % », borné entre 0 et 100 par défaut. La
 * valeur du formulaire est le pourcentage lui-même (12,5 pour 12,5 %), pas une fraction.
 *
 * À utiliser pour un taux, une remise, une part.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IPercentFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <PercentField name="rate" label="Remise" decimals={1} />
 * ```
 * @since 0.3.0
 */
export function PercentField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IPercentFieldProps<TValues, TName>,
): ReactElement {
  const { min = 0, max = 100, ...numberProps } = props;
  return <NumberField {...numberProps} unit="%" min={min} max={max} />;
}
