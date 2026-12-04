import { Autocomplete, TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { AUTOCOMPLETE_TEXTS } from "../autocomplete-texts";
import type { IFieldOption } from "../field-option";
import { findOption } from "../find-option";

/**
 * Props de {@link RHFAutocompleteField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```tsx
 * const props: IRHFAutocompleteFieldProps<IBookForm> = { name: "countryCode", label: "Pays", options: [] };
 * ```
 * @since 0.3.0
 */
export interface IRHFAutocompleteFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  /** Options proposées, filtrées au fil de la frappe. */
  options: readonly IFieldOption<TValue>[];
  /** Texte affiché quand aucune option ne correspond. Par défaut : « Aucun résultat ». */
  noOptionsText?: string | undefined;
}

/**
 * Champ de choix avec recherche dans une liste connue d'options : la liste se filtre au fil de
 * la frappe ; la valeur du formulaire est celle de l'option choisie (`null` sans choix).
 *
 * À utiliser pour une longue liste d'options déjà chargées (pays, catégories). Options à
 * chercher sur le serveur : `RHFAsyncAutocompleteField` ; valeurs libres : `RHFTagsField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @param props - Voir {@link IRHFAutocompleteFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFAutocompleteField name="countryCode" label="Pays" options={countryOptions} />
 * ```
 * @since 0.3.0
 */
export function RHFAutocompleteField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFAutocompleteFieldProps<TValues, TName, TValue>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const { field, fieldState, helperText, inputId } = useFormField(fieldProps);
  return (
    <Autocomplete
      {...AUTOCOMPLETE_TEXTS}
      id={inputId}
      options={fieldProps.options}
      value={findOption(fieldProps.options, field.value) ?? null}
      onChange={(_, option) => {
        field.onChange(option?.value ?? null);
      }}
      onBlur={field.onBlur}
      getOptionLabel={(option) => option.label}
      getOptionDisabled={(option) => option.disabled === true}
      isOptionEqualToValue={(option, value) => option.value === value.value}
      noOptionsText={fieldProps.noOptionsText ?? "Aucun résultat"}
      disabled={field.disabled}
      readOnly={fieldProps.readOnly}
      fullWidth={fieldProps.fullWidth ?? true}
      size={fieldProps.size}
      sx={fieldProps.sx}
      renderInput={(params) => (
        <TextField
          {...params}
          name={field.name}
          inputRef={field.ref}
          label={fieldProps.label}
          variant={fieldProps.variant}
          placeholder={fieldProps.placeholder}
          required={fieldProps.required}
          error={fieldState.invalid}
          helperText={helperText}
        />
      )}
    />
  );
}
