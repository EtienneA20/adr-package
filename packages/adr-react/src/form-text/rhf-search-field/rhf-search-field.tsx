import { IconButton, InputAdornment, TextField } from "@mui/material";
import { type ReactElement, useEffect, useRef } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf, textOf } from "../../form-shared";
import { CloseIcon, SearchIcon } from "../../icons";

/**
 * Props de {@link RHFSearchField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFSearchFieldProps<IFilters> = { name: "q", label: "Rechercher", onSearch: setQuery };
 * ```
 * @since 0.3.0
 */
export interface IRHFSearchFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Appelé avec le texte recherché, une fois la frappe terminée (voir `debounceMs`). */
  onSearch?: ((value: string) => void) | undefined;
  /** Délai sans frappe avant d'appeler `onSearch`, en millisecondes. Par défaut 300. */
  debounceMs?: number | undefined;
  /** Nom accessible du bouton qui vide le champ. Par défaut : « Effacer la recherche ». */
  clearLabel?: string | undefined;
}

/**
 * Champ de recherche : loupe décorative, bouton pour vider le champ, et `onSearch` appelé une
 * fois la frappe terminée (anti-rebond), pour ne pas lancer une requête par caractère.
 *
 * À utiliser pour la recherche globale d'une liste (paramètre `q` du contrat de liste), dans un
 * formulaire de filtres.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFSearchFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFSearchField name="q" label="Rechercher un livre" onSearch={(q) => navigate({ search: { q } })} />
 * ```
 * @since 0.3.0
 */
export function RHFSearchField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFSearchFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const value = textOf(field.value);
  const { onSearch, debounceMs = 300 } = fieldProps;
  const lastSearch = useRef(value);

  useEffect(() => {
    if (value === lastSearch.current) return undefined;
    const timer = setTimeout(() => {
      lastSearch.current = value;
      onSearch?.(value);
    }, debounceMs);
    return () => {
      clearTimeout(timer);
    };
  }, [value, debounceMs, onSearch]);

  const clear =
    value === "" ? undefined : (
      <InputAdornment position="end">
        <IconButton
          aria-label={fieldProps.clearLabel ?? "Effacer la recherche"}
          edge="end"
          onClick={() => {
            field.onChange("");
          }}
        >
          <CloseIcon />
        </IconButton>
      </InputAdornment>
    );
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        htmlInput: { spellCheck: false, enterKeyHint: "search" },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
          endAdornment: clear,
        },
      })}
      type="search"
    />
  );
}
