import { Autocomplete, Chip, TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { AUTOCOMPLETE_TEXTS } from "../autocomplete-texts";

/**
 * Props de {@link RHFTagsField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFTagsFieldProps<IBookForm> = { name: "keywords", label: "Mots-clés", suggestions: [] };
 * ```
 * @since 0.3.0
 */
export interface IRHFTagsFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Valeurs proposées en complément de la saisie libre. */
  suggestions?: readonly string[] | undefined;
  /** Nombre maximal d'étiquettes : la saisie est bloquée au-delà. */
  maxTags?: number | undefined;
}

/**
 * Étiquettes nettoyées : espaces retirés, vides et doublons supprimés (sans tenir compte de la
 * casse), dans l'ordre de saisie.
 *
 * @param values - Étiquettes saisies.
 * @returns Les étiquettes.
 */
function cleanTags(values: readonly string[]): string[] {
  const seen = new Set<string>();
  return values
    .map((value) => value.trim())
    .filter((value) => {
      const key = value.toLocaleLowerCase("fr");
      if (value === "" || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/**
 * Saisie d'étiquettes libres (mots-clés) affichées en pastilles, avec suggestions facultatives :
 * Entrée valide une étiquette, Retour arrière supprime la dernière. La valeur du formulaire est
 * un tableau de textes, sans doublon.
 *
 * À utiliser pour des valeurs libres multiples. Choix parmi une liste fermée :
 * `RHFMultiSelectField` ou `RHFCheckboxGroupField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFTagsFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFTagsField name="keywords" label="Mots-clés" suggestions={["roman", "science-fiction"]} maxTags={5} />
 * ```
 * @since 0.3.0
 */
export function RHFTagsField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFTagsFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const { field, fieldState, helperText, inputId } = useFormField(fieldProps);
  const tags = Array.isArray(field.value) ? (field.value as string[]) : [];
  const full = fieldProps.maxTags !== undefined && tags.length >= fieldProps.maxTags;
  return (
    <Autocomplete
      {...AUTOCOMPLETE_TEXTS}
      multiple
      freeSolo
      id={inputId}
      options={fieldProps.suggestions ?? []}
      value={tags}
      onChange={(_, values) => {
        field.onChange(cleanTags(values).slice(0, fieldProps.maxTags));
      }}
      onBlur={field.onBlur}
      getOptionDisabled={() => full}
      disabled={field.disabled}
      readOnly={fieldProps.readOnly}
      fullWidth={fieldProps.fullWidth ?? true}
      size={fieldProps.size}
      sx={fieldProps.sx}
      renderValue={(values, getItemProps) =>
        values.map((value, index) => {
          const { key, ...itemProps } = getItemProps({ index });
          return <Chip key={key} size="small" label={value} {...itemProps} />;
        })
      }
      renderInput={(params) => (
        <TextField
          {...params}
          name={field.name}
          inputRef={field.ref}
          label={fieldProps.label}
          variant={fieldProps.variant}
          placeholder={full ? undefined : fieldProps.placeholder}
          required={fieldProps.required}
          error={fieldState.invalid}
          helperText={helperText}
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, readOnly: full || fieldProps.readOnly },
          }}
        />
      )}
    />
  );
}
