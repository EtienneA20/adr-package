import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps } from "../../form-core";
import { FormattedTextField } from "../formatted-text-field";

/**
 * Props de {@link PostalCodeField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IPostalCodeFieldProps<IAddressForm> = { name: "postalCode", label: "Code postal" };
 * ```
 * @since 0.3.0
 */
export type IPostalCodeFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;

/**
 * Valeur d'un code postal saisi : les 5 premiers chiffres.
 *
 * @param text - Texte saisi.
 * @returns Les chiffres.
 */
function parsePostalCode(text: string): string {
  return text.replace(/\D/g, "").slice(0, 5);
}

/**
 * Champ de code postal français : clavier numérique, saisie automatique `postal-code`, cinq
 * chiffres au plus (les espaces et lettres tapés sont ignorés).
 *
 * À utiliser dans une adresse en France ; la validation reste celle du schéma (`isPostalCodeFr`
 * d'adr-misc).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IPostalCodeFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <PostalCodeField name="postalCode" label="Code postal" required />
 * ```
 * @since 0.3.0
 */
export function PostalCodeField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IPostalCodeFieldProps<TValues, TName>,
): ReactElement {
  return (
    <FormattedTextField
      {...props}
      parse={parsePostalCode}
      format={(value) => value}
      inputMode="numeric"
      autoComplete="postal-code"
    />
  );
}
