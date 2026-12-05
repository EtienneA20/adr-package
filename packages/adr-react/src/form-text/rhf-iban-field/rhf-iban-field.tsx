import { formatIban } from "@etiennea20/adr-misc";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useRHFFieldProps } from "../../form-core";
import { RHFFormattedTextField } from "../rhf-formatted-text-field";

/**
 * Props de {@link RHFIbanField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFIbanFieldProps<IPaymentForm> = { name: "iban", label: "IBAN" };
 * ```
 * @since 0.3.0
 */
export type IRHFIbanFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;

/**
 * Valeur d'un IBAN saisi : lettres et chiffres en majuscules, 34 caractères au plus.
 *
 * @param text - Texte saisi.
 * @returns L'IBAN compact.
 */
function parseIban(text: string): string {
  return text
    .replace(/[^\da-z]/gi, "")
    .toUpperCase()
    .slice(0, 34);
}

/**
 * Champ d'IBAN : valeur enregistrée compacte en majuscules, présentation par groupes de quatre
 * caractères à la sortie du champ (`formatIban` d'adr-misc).
 *
 * À utiliser pour des coordonnées bancaires ; la validation (clé de contrôle) reste celle du
 * schéma : `z.string().refine(isIban, "IBAN invalide")` avec `isIban` d'adr-misc.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFIbanFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFIbanField name="iban" label="IBAN" required />
 * ```
 * @since 0.3.0
 */
export function RHFIbanField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFIbanFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  return (
    <RHFFormattedTextField
      {...fieldProps}
      parse={parseIban}
      format={(value) => formatIban(value)}
      maxLength={42}
    />
  );
}
