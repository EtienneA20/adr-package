import { MenuItem, TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField } from "../../form-core";
import { textFieldPropsOf } from "../../form-shared";
import type { IFieldOption } from "../field-option";
import { findOption } from "../find-option";

/**
 * Props de {@link SelectField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```tsx
 * const props: ISelectFieldProps<IBookForm> = { name: "status", label: "Statut", options: [] };
 * ```
 * @since 0.3.0
 */
export interface ISelectFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  /** Options proposées. */
  options: readonly IFieldOption<TValue>[];
  /** Libellé d'une première option vide, qui enregistre `null` (« Aucun »). Sans elle, pas de retour à vide. */
  emptyLabel?: string | undefined;
}

/**
 * Liste déroulante d'une valeur parmi des options connues (texte ou nombre, type conservé),
 * reliée à react-hook-form ; `null` quand rien n'est choisi.
 *
 * À utiliser pour 5 à 15 options. Moins : `RadioGroupField` (toutes visibles) ; davantage ou
 * avec recherche : `AutocompleteField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @param props - Voir {@link ISelectFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <SelectField
 *   name="status"
 *   label="Statut"
 *   emptyLabel="Tous"
 *   options={[{ value: "available", label: "Disponible" }, { value: "loaned", label: "Emprunté" }]}
 * />
 * ```
 * @since 0.3.0
 */
export function SelectField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: ISelectFieldProps<TValues, TName, TValue>): ReactElement {
  const state = useFormField(props);
  const { field } = state;
  const { options, emptyLabel } = props;
  return (
    <TextField
      {...textFieldPropsOf(props, state, {
        value: findOption(options, field.value)?.value ?? "",
        onChange: (event) => {
          field.onChange(findOption(options, event.target.value)?.value ?? null);
        },
      })}
      select
    >
      {emptyLabel === undefined ? null : (
        <MenuItem value="">
          <em>{emptyLabel}</em>
        </MenuItem>
      )}
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
