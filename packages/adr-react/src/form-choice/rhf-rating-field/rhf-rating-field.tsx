import { Rating } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { FieldControl } from "../../form-shared";

/**
 * Props de {@link RHFRatingField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFRatingFieldProps<IReviewForm> = { name: "stars", label: "Note" };
 * ```
 * @since 0.3.0
 */
export interface IRHFRatingFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Note maximale (nombre d'étoiles). Par défaut 5. */
  max?: number | undefined;
  /** Précision de la note (`0.5` pour des demi-étoiles). Par défaut 1. */
  precision?: number | undefined;
}

/**
 * Nom accessible d'une note (« 3 étoiles »).
 *
 * @param value - Note.
 * @returns Le texte.
 */
function starsLabel(value: number): string {
  return `${String(value).replace(".", ",")} étoile${value > 1 ? "s" : ""}`;
}

/**
 * Note par étoiles dont la valeur est un nombre (`null` sans note) : chaque étoile est un bouton
 * radio nommé (« 3 étoiles »), au clavier comme à la souris.
 *
 * À utiliser pour un avis ou une évaluation sur une échelle courte.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFRatingFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFRatingField name="stars" label="Votre note" precision={0.5} />
 * ```
 * @since 0.3.0
 */
export function RHFRatingField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFRatingFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  // Référence isolée : la règle react-hooks/refs traiterait sinon tout `field` comme une ref.
  const { ref: fieldRef } = field;
  return (
    <FieldControl base={fieldProps} state={state} variant="fieldset">
      <Rating
        name={field.name}
        value={typeof field.value === "number" ? field.value : null}
        max={fieldProps.max ?? 5}
        precision={fieldProps.precision ?? 1}
        readOnly={fieldProps.readOnly}
        disabled={field.disabled}
        getLabelText={starsLabel}
        emptyLabelText="Aucune note"
        onChange={(_, value) => {
          field.onChange(value);
        }}
        onBlur={field.onBlur}
        ref={fieldRef}
      />
    </FieldControl>
  );
}
