import { FormControl, FormHelperText, FormLabel, OutlinedInput, Stack } from "@mui/material";
import { type ReactElement, type Ref, useRef } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textOf } from "../../form-shared";

/**
 * Props de {@link RHFOtpField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFOtpFieldProps<IVerifyForm> = { name: "code", label: "Code reçu par SMS", length: 6 };
 * ```
 * @since 0.3.0
 */
export interface IRHFOtpFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /** Nombre de caractères du code. Par défaut 6. */
  length?: number | undefined;
  /** N'accepte que des chiffres (clavier numérique). Par défaut `true`. */
  numeric?: boolean | undefined;
}

/**
 * Nettoie une saisie : chiffres seulement si demandé, majuscules sinon.
 *
 * @param text - Texte saisi ou collé.
 * @param numeric - Chiffres seulement.
 * @returns Les caractères acceptés.
 */
function clean(text: string, numeric: boolean): string {
  return numeric ? text.replace(/\D/g, "") : text.replace(/[^\da-z]/gi, "").toUpperCase();
}

/**
 * Nouveau code après une saisie dans une case : caractère remplacé, effacé, ou code collé qui
 * remplit les cases suivantes.
 *
 * @param chars - Caractères actuels, un par case.
 * @param index - Case modifiée.
 * @param typed - Caractères acceptés saisis dans la case (vide pour un effacement).
 * @returns Le code et la case à activer ensuite.
 */
function nextCode(
  chars: readonly string[],
  index: number,
  typed: string,
): { code: string; focus: number } {
  const next = [...chars];
  if (typed === "") next[index] = "";
  Array.from(typed).forEach((char, offset) => {
    if (index + offset < next.length) next[index + offset] = char;
  });
  const focus = typed === "" ? index : Math.min(index + typed.length, chars.length - 1);
  return { code: next.join(""), focus };
}

/** Props d'une case du code. */
interface IOtpBoxProps {
  index: number;
  length: number;
  char: string;
  numeric: boolean;
  inputRef: Ref<HTMLInputElement>;
  onType: (index: number, text: string) => void;
  onBack: (index: number) => void;
  onBlur: () => void;
  readOnly: boolean | undefined;
  size: "small" | "medium" | undefined;
  id: string | undefined;
}

/**
 * Une case du code : un caractère, nom accessible « Caractère n sur N ».
 *
 * @param props - Position, caractère et gestionnaires.
 * @returns La case.
 */
function OtpBox(props: IOtpBoxProps): ReactElement {
  const { index, char } = props;
  return (
    <OutlinedInput
      id={props.id}
      value={char}
      inputRef={props.inputRef}
      onChange={(event) => {
        // La case contient déjà un caractère : ne garder que ce qui vient d'être tapé.
        const raw = event.target.value;
        props.onType(index, char === "" ? raw : raw.replace(char, ""));
      }}
      onKeyDown={(event) => {
        if (event.key === "Backspace" && char === "") props.onBack(index);
      }}
      onBlur={props.onBlur}
      readOnly={props.readOnly}
      size={props.size}
      inputProps={{
        "aria-label": `Caractère ${index + 1} sur ${props.length}`,
        inputMode: props.numeric ? "numeric" : "text",
        autoComplete: index === 0 ? "one-time-code" : "off",
        style: { textAlign: "center", width: "2ch" },
      }}
    />
  );
}

/**
 * Champ de code à usage unique (validation par SMS ou e-mail) : une case par caractère, passage
 * automatique à la case suivante, retour arrière vers la précédente, et collage du code entier
 * depuis n'importe quelle case. La valeur du formulaire est le code complet (texte).
 *
 * À utiliser pour un code de vérification court. Chaque case a un nom accessible
 * (« Caractère 2 sur 6 ») et la première accepte la saisie automatique `one-time-code`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFOtpFieldProps}.
 * @returns Le groupe de cases.
 * @example
 * ```tsx
 * <RHFOtpField name="code" label="Code reçu par SMS" length={6} required />
 * ```
 * @since 0.3.0
 */
export function RHFOtpField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFOtpFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const { field, fieldState, helperText, inputId } = useFormField(fieldProps);
  const length = fieldProps.length ?? 6;
  const numeric = fieldProps.numeric !== false;
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const value = textOf(field.value);
  const chars = Array.from({ length }, (_, index) => value.charAt(index));

  const onType = (index: number, text: string): void => {
    const { code, focus } = nextCode(chars, index, clean(text, numeric));
    field.onChange(code);
    inputs.current[focus]?.focus();
  };
  const onBack = (index: number): void => {
    if (index > 0) inputs.current[index - 1]?.focus();
  };

  return (
    <FormControl
      component="fieldset"
      error={fieldState.invalid}
      disabled={field.disabled}
      required={fieldProps.required}
      sx={fieldProps.sx}
    >
      <FormLabel component="legend" sx={{ mb: 1 }}>
        {fieldProps.label}
      </FormLabel>
      <Stack direction="row" spacing={1}>
        {chars.map((char, index) => (
          <OtpBox
            // Cases fixes et ordonnées : l'index est une clé stable.
            key={`case-${String(index)}`}
            {...{ index, length, char, numeric, onType, onBack }}
            id={index === 0 ? inputId : undefined}
            inputRef={(element: HTMLInputElement | null) => {
              inputs.current[index] = element;
              if (index === 0) field.ref(element);
            }}
            onBlur={field.onBlur}
            readOnly={fieldProps.readOnly}
            size={fieldProps.size}
          />
        ))}
      </Stack>
      {helperText ? <FormHelperText>{helperText}</FormHelperText> : null}
    </FormControl>
  );
}
