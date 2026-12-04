import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useRHFFieldProps } from "../../form-core";
import { RHFFormattedTextField } from "../rhf-formatted-text-field";

/**
 * Props de {@link RHFSiretField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFSiretFieldProps<IPublisherForm> = { name: "siret", label: "SIRET" };
 * ```
 * @since 0.3.0
 */
export type IRHFSiretFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> = IFieldBaseProps<TValues, TName>;

/**
 * Valeur d'un SIRET saisi : les 14 premiers chiffres.
 *
 * @param text - Texte saisi.
 * @returns Les chiffres.
 */
function parseSiret(text: string): string {
  return text.replace(/\D/g, "").slice(0, 14);
}

/**
 * Présentation d'un SIRET : SIREN en trois groupes de trois chiffres, puis le NIC.
 *
 * @param value - Chiffres du SIRET.
 * @returns Le texte affiché (« 732 829 320 00074 »).
 */
function formatSiret(value: string): string {
  return value.replace(/^(\d{3})(\d{3})(\d{3})/, "$1 $2 $3 ").trim();
}

/**
 * Champ de numéro SIRET : clavier numérique, valeur enregistrée sans espaces (14 chiffres au
 * plus), présentation « 732 829 320 00074 » à la sortie du champ.
 *
 * À utiliser pour identifier un établissement ; la validation (clé de Luhn) reste celle du
 * schéma : `z.string().refine(isSiret, "SIRET invalide")` avec `isSiret` d'adr-misc.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFSiretFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFSiretField name="siret" label="SIRET" required />
 * ```
 * @since 0.3.0
 */
export function RHFSiretField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSiretFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  return (
    <RHFFormattedTextField
      {...fieldProps}
      parse={parseSiret}
      format={formatSiret}
      inputMode="numeric"
      maxLength={20}
    />
  );
}
