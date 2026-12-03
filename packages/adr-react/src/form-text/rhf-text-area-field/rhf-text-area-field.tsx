import { TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField } from "../../form-core";
import { helperWithCounter, textFieldPropsOf, textOf } from "../../form-shared";

/**
 * Props de {@link RHFTextAreaField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFTextAreaFieldProps<IBookForm> = { name: "summary", label: "Résumé", minRows: 4 };
 * ```
 * @since 0.3.0
 */
export interface IRHFTextAreaFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Nombre de lignes affichées au départ. Par défaut 3. */
  minRows?: number | undefined;
  /** Nombre de lignes au-delà duquel le champ défile au lieu de grandir. */
  maxRows?: number | undefined;
  /** Nombre maximal de caractères (attribut `maxlength`). */
  maxLength?: number | undefined;
  /** Affiche le compteur « n / maxLength » sous le champ (avec `maxLength`). Par défaut `true`. */
  showCounter?: boolean | undefined;
}

/**
 * Zone de texte sur plusieurs lignes, qui grandit avec son contenu, reliée à react-hook-form,
 * avec un compteur de caractères quand une longueur maximale est fixée.
 *
 * À utiliser pour un texte long (résumé, commentaire, motif). Pour une ligne : `RHFTextField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFTextAreaFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFTextAreaField name="summary" label="Résumé" maxLength={2000} minRows={4} maxRows={12} />
 * ```
 * @since 0.3.0
 */
export function RHFTextAreaField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTextAreaFieldProps<TValues, TName>,
): ReactElement {
  const state = useFormField(props);
  const { maxLength } = props;
  const length = textOf(state.field.value).length;
  const counter = props.showCounter !== false && maxLength !== undefined;
  return (
    <TextField
      {...textFieldPropsOf(props, state, {
        htmlInput: { maxLength },
        helperText: counter ? helperWithCounter(state.helperText, length, maxLength) : undefined,
      })}
      multiline
      minRows={props.minRows ?? 3}
      maxRows={props.maxRows}
    />
  );
}
