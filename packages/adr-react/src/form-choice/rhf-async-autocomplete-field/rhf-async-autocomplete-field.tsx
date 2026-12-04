import { Autocomplete, CircularProgress, TextField } from "@mui/material";
import { type AutocompleteRenderInputParams } from "@mui/material";
import { type ReactElement, type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { AUTOCOMPLETE_TEXTS } from "../autocomplete-texts";
import type { IFieldOption } from "../field-option";

/**
 * Charge les options correspondant à une recherche.
 *
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```ts
 * const loadAuthors: OptionsLoader = (query, signal) =>
 *   api.get("/authors", { params: { q: query }, signal }).then((r) => r.data.items.map(toOption));
 * ```
 * @since 0.3.0
 */
export type OptionsLoader<TValue extends string | number = string | number> = (
  query: string,
  signal: AbortSignal,
) => Promise<IFieldOption<TValue>[]>;

/**
 * Props de {@link RHFAsyncAutocompleteField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```tsx
 * const props: IRHFAsyncAutocompleteFieldProps<ILoanForm> = { name: "book", label: "Livre", loadOptions };
 * ```
 * @since 0.3.0
 */
export interface IRHFAsyncAutocompleteFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  /** Charge les options d'une recherche ; `signal` annule la requête devenue inutile. */
  loadOptions: OptionsLoader<TValue>;
  /** Délai sans frappe avant le chargement, en millisecondes. Par défaut 300. */
  debounceMs?: number | undefined;
  /** Nombre minimal de caractères avant de chercher. Par défaut 1. */
  minQueryLength?: number | undefined;
  /** Texte affiché quand la recherche ne trouve rien. Par défaut : « Aucun résultat ». */
  noOptionsText?: string | undefined;
}

interface IAsyncOptions<TValue extends string | number> {
  options: IFieldOption<TValue>[];
  loading: boolean;
  failed: boolean;
}

/**
 * Charge les options d'une recherche après un délai sans frappe, en annulant la requête
 * précédente ; `query` à `null` (liste fermée) ne charge rien.
 *
 * @param load - Chargeur d'options.
 * @param query - Recherche courante, ou `null`.
 * @param debounceMs - Délai sans frappe.
 * @returns Les options et l'état du chargement.
 */
function useAsyncOptions<TValue extends string | number>(
  load: OptionsLoader<TValue>,
  query: string | null,
  debounceMs: number,
): IAsyncOptions<TValue> {
  const [state, setState] = useState<IAsyncOptions<TValue>>({
    options: [],
    loading: false,
    failed: false,
  });
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });
  useEffect(() => {
    if (query === null) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setState((previous) => ({ ...previous, loading: true, failed: false }));
      loadRef.current(query, controller.signal).then(
        (options) => {
          if (!controller.signal.aborted) setState({ options, loading: false, failed: false });
        },
        () => {
          if (!controller.signal.aborted) setState({ options: [], loading: false, failed: true });
        },
      );
    }, debounceMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, debounceMs]);
  return state;
}

/**
 * Texte de la liste vide selon l'état de la recherche.
 *
 * @param state - État du chargement.
 * @param tooShort - Recherche plus courte que le minimum.
 * @param props - Minimum et texte « aucun résultat ».
 * @returns Le texte.
 */
function emptyText(
  state: IAsyncOptions<string | number>,
  tooShort: boolean,
  props: { minQueryLength?: number | undefined; noOptionsText?: string | undefined },
): string {
  if (state.failed) return "Impossible de charger les propositions. Réessayez.";
  if (tooShort) return `Saisissez au moins ${props.minQueryLength ?? 1} caractère(s)`;
  return props.noOptionsText ?? "Aucun résultat";
}

/**
 * Options telles que renvoyées par le serveur, qui a déjà filtré : aucun filtrage local.
 *
 * @typeParam T - Type d'une option.
 * @param options - Options chargées.
 * @returns Les mêmes options.
 */
function keepOptions<T>(options: T[]): T[] {
  return options;
}

/** Lecture des options : libellé, désactivation et égalité par valeur. */
const OPTION_PROPS = {
  getOptionLabel: (option: IFieldOption<string | number>): string => option.label,
  getOptionDisabled: (option: IFieldOption<string | number>): boolean => option.disabled === true,
  isOptionEqualToValue: (
    option: IFieldOption<string | number>,
    selected: IFieldOption<string | number>,
  ): boolean => option.value === selected.value,
};

/**
 * Zone de saisie de l'autocomplétion, avec l'indicateur de chargement.
 *
 * @param props - Paramètres de MUI, état du chargement et du champ.
 * @returns La zone de saisie.
 */
function AsyncInput(props: {
  params: AutocompleteRenderInputParams;
  loading: boolean;
  base: Pick<IFieldBaseProps<FieldValues>, "label" | "placeholder" | "required" | "variant">;
  state: { name: string; inputRef: Ref<HTMLInputElement>; invalid: boolean; helperText: ReactNode };
}): ReactElement {
  const { params, base, state } = props;
  return (
    <TextField
      {...params}
      name={state.name}
      inputRef={state.inputRef}
      label={base.label}
      variant={base.variant}
      placeholder={base.placeholder}
      required={base.required}
      error={state.invalid}
      helperText={state.helperText}
      slotProps={{
        ...params.slotProps,
        input: {
          ...params.slotProps.input,
          endAdornment: (
            <>
              {props.loading ? (
                <CircularProgress color="inherit" size={18} aria-label="Chargement" />
              ) : null}
              {params.slotProps.input.endAdornment}
            </>
          ),
        },
      }}
    />
  );
}

/**
 * Champ de choix dont les options sont cherchées sur le serveur au fil de la frappe (anti-rebond,
 * annulation de la requête précédente, indicateur de chargement, message en cas d'échec). La
 * valeur du formulaire est l'option choisie entière (`{ value, label }`), pour afficher son
 * libellé sans recharger.
 *
 * À utiliser pour choisir une ressource parmi beaucoup (livre, adhérent) avec la recherche `q`
 * du contrat de liste. Indépendant du client HTTP : `loadOptions` reçoit la recherche et un
 * `AbortSignal`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @param props - Voir {@link IRHFAsyncAutocompleteFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFAsyncAutocompleteField
 *   name="book"
 *   label="Livre"
 *   loadOptions={(q, signal) => searchBooks(q, signal).then((books) => books.map((b) => ({ value: b.id, label: b.title })))}
 * />
 * ```
 * @since 0.3.0
 */
export function RHFAsyncAutocompleteField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFAsyncAutocompleteFieldProps<TValues, TName, TValue>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const formField = useFormField(fieldProps);
  const { field, inputId } = formField;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const tooShort = query.trim().length < (fieldProps.minQueryLength ?? 1);
  const state = useAsyncOptions(
    fieldProps.loadOptions,
    open && !tooShort ? query.trim() : null,
    fieldProps.debounceMs ?? 300,
  );
  const toggle = (next: boolean) => () => {
    setOpen(next);
  };
  return (
    <Autocomplete
      {...AUTOCOMPLETE_TEXTS}
      id={inputId}
      open={open}
      onOpen={toggle(true)}
      onClose={toggle(false)}
      options={tooShort ? [] : state.options}
      value={field.value ?? null}
      onChange={(_, option) => {
        field.onChange(option);
      }}
      onInputChange={(_, text) => {
        setQuery(text);
      }}
      onBlur={field.onBlur}
      {...OPTION_PROPS}
      filterOptions={keepOptions}
      loading={state.loading}
      noOptionsText={emptyText(state, tooShort, fieldProps)}
      disabled={field.disabled}
      readOnly={fieldProps.readOnly}
      fullWidth={fieldProps.fullWidth ?? true}
      size={fieldProps.size}
      sx={fieldProps.sx}
      renderInput={(params) => (
        <AsyncInput
          params={params}
          loading={state.loading}
          base={fieldProps}
          state={{
            name: field.name,
            inputRef: field.ref,
            invalid: formField.fieldState.invalid,
            helperText: formField.helperText,
          }}
        />
      )}
    />
  );
}
