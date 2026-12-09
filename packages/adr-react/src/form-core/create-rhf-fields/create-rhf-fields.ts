import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import type {
  IRHFAsyncAutocompleteFieldProps,
  IRHFAutocompleteFieldProps,
  IRHFCheckboxFieldProps,
  IRHFCheckboxGroupFieldProps,
  IRHFMultiSelectFieldProps,
  IRHFRadioGroupFieldProps,
  IRHFRangeSliderFieldProps,
  IRHFRatingFieldProps,
  IRHFSelectFieldProps,
  IRHFSliderFieldProps,
  IRHFSwitchFieldProps,
  IRHFTagsFieldProps,
  IRHFToggleButtonFieldProps,
} from "../../form-choice";
import type {
  IRHFFileDropzoneFieldProps,
  IRHFFileFieldProps,
  IRHFImageFieldProps,
} from "../../form-file";
import type {
  IRHFColorFieldProps,
  IRHFCurrencyFieldProps,
  IRHFEmailFieldProps,
  IRHFFormattedTextFieldProps,
  IRHFIbanFieldProps,
  IRHFNumberFieldProps,
  IRHFOtpFieldProps,
  IRHFPasswordFieldProps,
  IRHFPercentFieldProps,
  IRHFPhoneFieldProps,
  IRHFPostalCodeFieldProps,
  IRHFSearchFieldProps,
  IRHFSiretFieldProps,
  IRHFTextAreaFieldProps,
  IRHFTextFieldProps,
  IRHFUrlFieldProps,
} from "../../form-text";

/**
 * Champs du sous-chemin `@etiennea20/adr-react/form`, typés par les valeurs d'un formulaire :
 * `name` n'accepte que les chemins de `TValues`, et seuls les génériques propres au champ
 * (`TName`, `TValue` des champs de choix) restent à déduire des props.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @example
 * ```ts
 * type TodoTextField = IRHFFieldComponents<ITodoFormValues>["RHFTextField"];
 * ```
 * @since 0.4.0
 */
export interface IRHFFieldComponents<TValues extends FieldValues> {
  /** `RHFAsyncAutocompleteField` typé par le formulaire (`TValue` déduit des options). */
  RHFAsyncAutocompleteField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFAsyncAutocompleteFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  /** `RHFAutocompleteField` typé par le formulaire (`TValue` déduit des options). */
  RHFAutocompleteField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFAutocompleteFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  /** `RHFCheckboxField` typé par le formulaire. */
  RHFCheckboxField: <TName extends FieldPath<TValues>>(
    props: IRHFCheckboxFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFCheckboxGroupField` typé par le formulaire (`TValue` déduit des options). */
  RHFCheckboxGroupField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFCheckboxGroupFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  /** `RHFColorField` typé par le formulaire. */
  RHFColorField: <TName extends FieldPath<TValues>>(
    props: IRHFColorFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFCurrencyField` typé par le formulaire. */
  RHFCurrencyField: <TName extends FieldPath<TValues>>(
    props: IRHFCurrencyFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFEmailField` typé par le formulaire. */
  RHFEmailField: <TName extends FieldPath<TValues>>(
    props: IRHFEmailFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFFileDropzoneField` typé par le formulaire. */
  RHFFileDropzoneField: <TName extends FieldPath<TValues>>(
    props: IRHFFileDropzoneFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFFileField` typé par le formulaire. */
  RHFFileField: <TName extends FieldPath<TValues>>(
    props: IRHFFileFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFFormattedTextField` typé par le formulaire. */
  RHFFormattedTextField: <TName extends FieldPath<TValues>>(
    props: IRHFFormattedTextFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFIbanField` typé par le formulaire. */
  RHFIbanField: <TName extends FieldPath<TValues>>(
    props: IRHFIbanFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFImageField` typé par le formulaire. */
  RHFImageField: <TName extends FieldPath<TValues>>(
    props: IRHFImageFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFMultiSelectField` typé par le formulaire (`TValue` déduit des options). */
  RHFMultiSelectField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFMultiSelectFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  /** `RHFNumberField` typé par le formulaire. */
  RHFNumberField: <TName extends FieldPath<TValues>>(
    props: IRHFNumberFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFOtpField` typé par le formulaire. */
  RHFOtpField: <TName extends FieldPath<TValues>>(
    props: IRHFOtpFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFPasswordField` typé par le formulaire. */
  RHFPasswordField: <TName extends FieldPath<TValues>>(
    props: IRHFPasswordFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFPercentField` typé par le formulaire. */
  RHFPercentField: <TName extends FieldPath<TValues>>(
    props: IRHFPercentFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFPhoneField` typé par le formulaire. */
  RHFPhoneField: <TName extends FieldPath<TValues>>(
    props: IRHFPhoneFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFPostalCodeField` typé par le formulaire. */
  RHFPostalCodeField: <TName extends FieldPath<TValues>>(
    props: IRHFPostalCodeFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFRadioGroupField` typé par le formulaire (`TValue` déduit des options). */
  RHFRadioGroupField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFRadioGroupFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  /** `RHFRangeSliderField` typé par le formulaire. */
  RHFRangeSliderField: <TName extends FieldPath<TValues>>(
    props: IRHFRangeSliderFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFRatingField` typé par le formulaire. */
  RHFRatingField: <TName extends FieldPath<TValues>>(
    props: IRHFRatingFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFSearchField` typé par le formulaire. */
  RHFSearchField: <TName extends FieldPath<TValues>>(
    props: IRHFSearchFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFSelectField` typé par le formulaire (`TValue` déduit des options). */
  RHFSelectField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFSelectFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  /** `RHFSiretField` typé par le formulaire. */
  RHFSiretField: <TName extends FieldPath<TValues>>(
    props: IRHFSiretFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFSliderField` typé par le formulaire. */
  RHFSliderField: <TName extends FieldPath<TValues>>(
    props: IRHFSliderFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFSwitchField` typé par le formulaire. */
  RHFSwitchField: <TName extends FieldPath<TValues>>(
    props: IRHFSwitchFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFTagsField` typé par le formulaire. */
  RHFTagsField: <TName extends FieldPath<TValues>>(
    props: IRHFTagsFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFTextAreaField` typé par le formulaire. */
  RHFTextAreaField: <TName extends FieldPath<TValues>>(
    props: IRHFTextAreaFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFTextField` typé par le formulaire. */
  RHFTextField: <TName extends FieldPath<TValues>>(
    props: IRHFTextFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFToggleButtonField` typé par le formulaire (`TValue` déduit des options). */
  RHFToggleButtonField: <TName extends FieldPath<TValues>, TValue extends string | number>(
    props: IRHFToggleButtonFieldProps<TValues, TName, TValue>,
  ) => ReactElement;
  /** `RHFUrlField` typé par le formulaire. */
  RHFUrlField: <TName extends FieldPath<TValues>>(
    props: IRHFUrlFieldProps<TValues, TName>,
  ) => ReactElement;
}

/**
 * Sélection de champs passée à la fonction renvoyée par {@link createRHFFields} : uniquement
 * des champs connus de `TMap`, sous leur nom exporté.
 *
 * @typeParam TMap - Carte des champs typés (`IRHFFieldComponents` ou
 * `IRHFDateFieldComponents`), instanciée avec `FieldValues`.
 * @typeParam TPicked - Champs passés.
 * @example
 * ```ts
 * type Picked = RHFFieldSelection<IRHFFieldComponents<FieldValues>, { RHFTextField: typeof RHFTextField }>;
 * ```
 * @since 0.4.0
 */
export type RHFFieldSelection<TMap, TPicked> = TPicked &
  Partial<TMap> &
  Record<Exclude<keyof TPicked, keyof TMap>, never>;

/**
 * Crée des champs de formulaire typés une seule fois par les valeurs du formulaire, pour ne plus
 * écrire les génériques à chaque champ (`<RHFTextField<ITodoFormValues, "title"> …>`).
 *
 * À utiliser dans un module de formulaire : on passe **seulement** les champs utilisés (le
 * bundle n'embarque qu'eux) ; ils sont renvoyés tels quels, avec un type où `name` n'accepte que
 * les chemins du formulaire. Les champs de date (`@etiennea20/adr-react/form-date`) se typent de
 * la même façon avec `createRHFDateFields`. Les composants `RHF*` restent utilisables
 * directement.
 *
 * Le double appel vient de TypeScript : il ne sait pas déduire les champs passés quand
 * `TValues` est donné explicitement.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @returns Une fonction qui reçoit les champs à typer et les renvoie typés.
 * @example
 * ```tsx
 * const { RHFTextField, RHFSelectField } = createRHFFields<ITodoFormValues>()({
 *   RHFTextField,
 *   RHFSelectField,
 * });
 *
 * <RHFTextField name="title" label="Titre" />;
 * <RHFSelectField name="priority" label="Priorité" options={PRIORITY_OPTIONS} />;
 * ```
 * @since 0.4.0
 */
export function createRHFFields<TValues extends FieldValues>(): <TPicked extends object>(
  fields: RHFFieldSelection<IRHFFieldComponents<FieldValues>, TPicked>,
) => Pick<IRHFFieldComponents<TValues>, keyof TPicked & keyof IRHFFieldComponents<TValues>> {
  // Les champs sont renvoyés tels quels : seul leur type change (TValues fixé), ce que
  // TypeScript ne sait pas déduire d'un composant générique.
  return (fields) =>
    fields as unknown as Pick<
      IRHFFieldComponents<TValues>,
      keyof typeof fields & keyof IRHFFieldComponents<TValues>
    >;
}
