import { TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf, textOf } from "../../form-shared";

/**
 * Props de {@link RHFUrlField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFUrlFieldProps<IPublisherForm> = { name: "website", label: "Site web" };
 * ```
 * @since 0.3.0
 */
export interface IRHFUrlFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Ajoute `https://` à la sortie du champ quand la saisie n'a pas de protocole. Par défaut `true`. */
  addProtocol?: boolean | undefined;
}

/**
 * Champ d'adresse web : clavier adapté sur mobile, sans correction orthographique, et
 * `https://` ajouté si l'utilisateur l'omet (« exemple.fr » devient « https://exemple.fr »).
 *
 * À utiliser pour un site ou un lien ; la validation reste celle du schéma (`z.url()`, ou
 * `isUrl` d'adr-misc).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFUrlFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFUrlField name="website" label="Site web" placeholder="https://exemple.fr" />
 * ```
 * @since 0.3.0
 */
export function RHFUrlField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFUrlFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const complete = (): void => {
    const value = textOf(field.value).trim();
    if (fieldProps.addProtocol !== false && value !== "" && !/^[a-z][a-z\d+.-]*:/i.test(value)) {
      field.onChange(`https://${value}`);
    }
  };
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        htmlInput: { autoComplete: "url", spellCheck: false },
        onBlur: complete,
      })}
      type="url"
    />
  );
}
