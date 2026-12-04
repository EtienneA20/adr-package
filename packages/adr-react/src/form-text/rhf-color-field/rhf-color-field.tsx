import { Box, InputAdornment, TextField } from "@mui/material";
import type { ReactElement } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf, textOf } from "../../form-shared";

/**
 * Props de {@link RHFColorField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFColorFieldProps<ICategoryForm> = { name: "color", label: "Couleur" };
 * ```
 * @since 0.3.0
 */
export interface IRHFColorFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Nom accessible du sélecteur de couleur natif. Par défaut : « Choisir la couleur ». */
  pickerLabel?: string | undefined;
}

const HEX_6 = /^#[\da-f]{6}$/i;

/**
 * Normalise une saisie de couleur : `#` ajouté, minuscules, forme courte `#abc` développée.
 *
 * @param value - Texte saisi.
 * @returns La couleur `#rrggbb`, ou la saisie si elle n'est pas reconnue.
 */
function normalize(value: string): string {
  const hex = value.trim().replace(/^#?/, "#").toLowerCase();
  if (/^#[\da-f]{3}$/.test(hex)) return hex.replace(/[\da-f]/g, (digit) => digit + digit);
  return HEX_6.test(hex) ? hex : value;
}

/**
 * Champ de couleur hexadécimale (`#rrggbb`) : saisie au clavier, ou choix avec le sélecteur
 * natif du navigateur placé au début du champ (qui sert aussi d'aperçu). La saisie est
 * normalisée à la sortie du champ (« E8735A » devient « #e8735a »).
 *
 * À utiliser pour une couleur d'étiquette ou de catégorie ; la validation reste celle du schéma
 * (`isHexColor` d'adr-misc).
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFColorFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFColorField name="color" label="Couleur de la catégorie" />
 * ```
 * @since 0.3.0
 */
export function RHFColorField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFColorFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const { field } = state;
  const value = textOf(field.value);
  const picker = (
    <InputAdornment position="start">
      <Box
        component="input"
        type="color"
        aria-label={fieldProps.pickerLabel ?? "Choisir la couleur"}
        value={HEX_6.test(value) ? value : "#000000"}
        disabled={field.disabled === true || fieldProps.readOnly === true}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          field.onChange(event.target.value);
        }}
        sx={{ width: 32, height: 32, p: 0, border: 0, bgcolor: "transparent", cursor: "pointer" }}
      />
    </InputAdornment>
  );
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        input: { startAdornment: picker },
        htmlInput: { spellCheck: false, maxLength: 7 },
        onBlur: () => {
          if (normalize(value) !== value) field.onChange(normalize(value));
        },
      })}
    />
  );
}
