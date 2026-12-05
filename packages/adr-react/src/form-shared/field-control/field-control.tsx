import { FormControl, FormHelperText, FormLabel } from "@mui/material";
import type { ReactElement, ReactNode } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import type { IFieldBaseProps, IFormFieldState } from "../../form-core";

/**
 * Props de {@link FieldControl}.
 *
 * @internal
 */
export interface IFieldControlProps<TValues extends FieldValues, TName extends FieldPath<TValues>> {
  /** Props communes du champ (libellé, obligatoire, styles…). */
  base: IFieldBaseProps<TValues, TName>;
  /** État du champ renvoyé par `useFormField`. */
  state: IFormFieldState<TValues, TName>;
  /**
   * `fieldset` : le libellé est la légende d'un groupe de contrôles (cases, boutons radio) ;
   * `label` : le libellé nomme un contrôle unique par `aria-labelledby` (`${inputId}-label`).
   */
  variant: "fieldset" | "label";
  /** Contrôle(s) du champ. */
  children: ReactNode;
}

/**
 * Cadre commun des champs qui ne sont pas des `TextField` : groupe (ou libellé), état d'erreur,
 * désactivation, obligatoire et texte d'aide (remplacé par l'erreur), avec les mêmes styles que
 * les autres champs du package.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IFieldControlProps}.
 * @returns Le cadre et ses contrôles.
 * @internal
 */
export function FieldControl<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IFieldControlProps<TValues, TName>,
): ReactElement {
  const { base, state, variant } = props;
  const isFieldset = variant === "fieldset";
  return (
    <FormControl
      component={isFieldset ? "fieldset" : "div"}
      error={state.fieldState.invalid}
      disabled={state.field.disabled}
      required={base.required}
      fullWidth={base.fullWidth ?? true}
      sx={base.sx}
    >
      <FormLabel
        component={isFieldset ? "legend" : "label"}
        id={`${state.inputId}-label`}
        sx={{ mb: 0.5 }}
      >
        {base.label}
      </FormLabel>
      {props.children}
      {state.helperText ? (
        <FormHelperText id={`${state.inputId}-helper`}>{state.helperText}</FormHelperText>
      ) : null}
    </FormControl>
  );
}
