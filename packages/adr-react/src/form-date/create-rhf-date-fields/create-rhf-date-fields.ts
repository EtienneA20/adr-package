import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import type { RHFFieldSelection } from "../../form-core";
import type { IRHFDatePickerFieldProps } from "../rhf-date-picker-field";
import type { IRHFDateRangePickerFieldProps } from "../rhf-date-range-picker-field";
import type { IRHFDateTimePickerFieldProps } from "../rhf-date-time-picker-field";
import type { IRHFTimePickerFieldProps } from "../rhf-time-picker-field";

/**
 * Champs de date du sous-chemin `@etiennea20/adr-react/form-date`, typés par les valeurs d'un
 * formulaire : `name` n'accepte que les chemins de `TValues`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @example
 * ```ts
 * type DueDateField = IRHFDateFieldComponents<ITodoFormValues>["RHFDatePickerField"];
 * ```
 * @since 0.4.0
 */
export interface IRHFDateFieldComponents<TValues extends FieldValues> {
  /** `RHFDatePickerField` typé par le formulaire. */
  RHFDatePickerField: <TName extends FieldPath<TValues>>(
    props: IRHFDatePickerFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFDateRangePickerField` typé par le formulaire. */
  RHFDateRangePickerField: <TName extends FieldPath<TValues>>(
    props: IRHFDateRangePickerFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFDateTimePickerField` typé par le formulaire. */
  RHFDateTimePickerField: <TName extends FieldPath<TValues>>(
    props: IRHFDateTimePickerFieldProps<TValues, TName>,
  ) => ReactElement;
  /** `RHFTimePickerField` typé par le formulaire. */
  RHFTimePickerField: <TName extends FieldPath<TValues>>(
    props: IRHFTimePickerFieldProps<TValues, TName>,
  ) => ReactElement;
}

/**
 * Crée des champs de date typés une seule fois par les valeurs du formulaire : équivalent de
 * `createRHFFields` (sous-chemin `/form`) pour les champs de `/form-date`.
 *
 * À utiliser à côté de `createRHFFields` dans un module de formulaire qui contient des dates ;
 * on passe seulement les champs utilisés, renvoyés tels quels avec un type où `name` n'accepte
 * que les chemins du formulaire.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @returns Une fonction qui reçoit les champs de date à typer et les renvoie typés.
 * @example
 * ```tsx
 * const { RHFDatePickerField } = createRHFDateFields<ITodoFormValues>()({ RHFDatePickerField });
 *
 * <RHFDatePickerField name="dueDate" label="Échéance" />;
 * ```
 * @since 0.4.0
 */
export function createRHFDateFields<TValues extends FieldValues>(): <TPicked extends object>(
  fields: RHFFieldSelection<IRHFDateFieldComponents<FieldValues>, TPicked>,
) => Pick<
  IRHFDateFieldComponents<TValues>,
  keyof TPicked & keyof IRHFDateFieldComponents<TValues>
> {
  // Les champs sont renvoyés tels quels : seul leur type change (TValues fixé), ce que
  // TypeScript ne sait pas déduire d'un composant générique.
  return (fields) =>
    fields as unknown as Pick<
      IRHFDateFieldComponents<TValues>,
      keyof typeof fields & keyof IRHFDateFieldComponents<TValues>
    >;
}
