import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";
import type { IFieldOption } from "../field-option";
import { findOption } from "../find-option";

/**
 * Props de {@link RHFToggleButtonField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @example
 * ```tsx
 * const props: IRHFToggleButtonFieldProps<IFilters> = { name: "format", label: "Format", options: [] };
 * ```
 * @since 0.3.0
 */
export interface IRHFToggleButtonFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
  TValue extends string | number = string | number,
> extends IFieldBaseProps<TValues, TName> {
  /** Options proposées, un bouton chacune. */
  options: readonly IFieldOption<TValue>[];
  /** Plusieurs boutons actifs à la fois : la valeur est alors un tableau. Par défaut `false`. */
  multiple?: boolean | undefined;
  /** Empêche de désactiver le bouton actif (un choix reste toujours fait). Par défaut `false`. */
  required?: boolean | undefined;
}

/**
 * Valeur enregistrée après un clic, selon le mode simple ou multiple.
 *
 * @param options - Options du champ.
 * @param next - Valeur renvoyée par le groupe de boutons.
 * @param multiple - Mode multiple.
 * @returns La valeur du formulaire.
 */
function valueOf<TValue extends string | number>(
  options: readonly IFieldOption<TValue>[],
  next: unknown,
  multiple: boolean,
): TValue | TValue[] | null {
  if (multiple)
    return options
      .filter((option) => (next as unknown[]).includes(option.value))
      .map((option) => option.value);
  return findOption(options, next)?.value ?? null;
}

/**
 * Groupe de boutons à bascule (contrôle segmenté) : choix unique ou multiple parmi quelques
 * options courtes, chaque bouton annonçant son état (`aria-pressed`).
 *
 * À utiliser pour un réglage d'affichage ou un filtre rapide (format, période). Pour un choix
 * de saisie classique : `RHFRadioGroupField` ou `RHFCheckboxGroupField`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @typeParam TValue - Type des valeurs des options.
 * @param props - Voir {@link IRHFToggleButtonFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFToggleButtonField name="format" label="Format" required options={[{ value: "paper", label: "Papier" }, { value: "ebook", label: "Numérique" }]} />
 * ```
 * @since 0.3.0
 */
export function RHFToggleButtonField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TValue extends string | number,
>(props: IRHFToggleButtonFieldProps<TValues, TName, TValue>): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  // Référence isolée : la règle react-hooks/refs traiterait sinon tout `field` comme une ref.
  const { ref: fieldRef } = field;
  const multiple = fieldProps.multiple === true;
  return (
    <FieldControl base={fieldProps} state={state} variant="fieldset">
      <ToggleButtonGroup
        value={field.value}
        exclusive={!multiple}
        size={fieldProps.size}
        aria-labelledby={`${state.inputId}-label`}
        onChange={(_, next: unknown) => {
          const blocked = fieldProps.required === true && !multiple && next === null;
          if (!blocked && fieldProps.readOnly !== true)
            field.onChange(valueOf(fieldProps.options, next, multiple));
        }}
        onBlur={field.onBlur}
        ref={fieldRef}
      >
        {fieldProps.options.map((option) => (
          <ToggleButton key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </FieldControl>
  );
}
