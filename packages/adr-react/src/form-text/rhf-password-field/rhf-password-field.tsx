import { getPasswordStrength, type IPasswordRules } from "@etiennea20/adr-misc";
import { Box, IconButton, InputAdornment, LinearProgress, TextField } from "@mui/material";
import { type ReactElement, type ReactNode, useState } from "react";
import type { FieldPath, FieldValues } from "react-hook-form";

import { type IFieldBaseProps, useFormField, useRHFFieldProps } from "../../form-core";
import { textFieldPropsOf, textOf } from "../../form-shared";
import { VisibilityIcon, VisibilityOffIcon } from "../../icons";
import { IconSwap } from "../../mui-shared";

/**
 * Props de {@link RHFPasswordField}.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @example
 * ```tsx
 * const props: IRHFPasswordFieldProps<ISignUpForm> = { name: "password", label: "Mot de passe", showStrength: true };
 * ```
 * @since 0.3.0
 */
export interface IRHFPasswordFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues> = FieldPath<TValues>,
> extends IFieldBaseProps<TValues, TName> {
  /**
   * Indice de saisie automatique : `new-password` (création, le gestionnaire de mots de passe
   * en propose un) ou `current-password` (connexion). Par défaut : `current-password`.
   */
  autoComplete?: "new-password" | "current-password" | undefined;
  /**
   * Affiche une jauge de robustesse (`getPasswordStrength` d'adr-misc) : `true` pour les règles
   * par défaut, ou les règles à appliquer. Par défaut `false`.
   */
  showStrength?: boolean | IPasswordRules | undefined;
  /**
   * Nom accessible du bouton qui affiche ou masque la saisie (son état est annoncé par
   * `aria-pressed`). Par défaut : « Afficher le mot de passe ».
   * @since 0.4.0
   */
  toggleLabel?: string | undefined;
  /**
   * Nom accessible de la jauge. Par défaut : « Robustesse du mot de passe ».
   * @since 0.4.0
   */
  strengthLabel?: string | undefined;
  /**
   * Libellés des cinq niveaux de robustesse (score 0 à 4 de `getPasswordStrength`). Par défaut :
   * « Très faible », « Faible », « Moyenne », « Bonne », « Forte ».
   * @since 0.4.0
   */
  strengthLevels?: PasswordStrengthLevels | undefined;
  /**
   * Texte affiché sous la jauge, à partir du libellé du niveau. Par défaut :
   * « Robustesse : » suivi du niveau en minuscules.
   * @since 0.4.0
   */
  formatStrength?: ((level: string) => string) | undefined;
}

/**
 * Libellés des cinq niveaux de robustesse d'un mot de passe, du score 0 (très faible) au
 * score 4 (fort).
 *
 * @example
 * ```ts
 * const levels: PasswordStrengthLevels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
 * ```
 * @since 0.4.0
 */
export type PasswordStrengthLevels = readonly [string, string, string, string, string];

const STRENGTH_LEVELS: PasswordStrengthLevels = [
  "Très faible",
  "Faible",
  "Moyenne",
  "Bonne",
  "Forte",
];
const STRENGTH_COLORS = ["error", "error", "primary", "success", "success"] as const;

/**
 * Texte par défaut sous la jauge.
 *
 * @param level - Libellé du niveau.
 * @returns « Robustesse : » suivi du niveau en minuscules.
 */
function defaultFormatStrength(level: string): string {
  return `Robustesse : ${level.toLowerCase()}`;
}

/**
 * Jauge de robustesse sous le texte d'aide.
 *
 * @param props - Texte d'aide, mot de passe, règles et libellés.
 * @returns Le texte d'aide suivi de la jauge.
 */
function StrengthMeter(props: {
  helperText: ReactNode;
  password: string;
  rules: IPasswordRules;
  label: string;
  levels: PasswordStrengthLevels;
  format: (level: string) => string;
}): ReactElement {
  const { score } = getPasswordStrength(props.password, props.rules);
  const level = props.levels[score];
  return (
    <Box component="span" sx={{ display: "grid", gap: 0.5 }}>
      {props.helperText ? <span>{props.helperText}</span> : null}
      <LinearProgress
        variant="determinate"
        value={score * 25}
        color={STRENGTH_COLORS[score]}
        aria-label={props.label}
        aria-valuetext={level}
        sx={{ height: 6, borderRadius: 999 }}
      />
      <span>{props.format(level)}</span>
    </Box>
  );
}

/**
 * Champ de mot de passe avec un bouton pour afficher ou masquer la saisie (état annoncé par
 * `aria-pressed`) et, en option, une jauge de robustesse.
 *
 * À utiliser pour la connexion (`autoComplete="current-password"`) et la création d'un mot de
 * passe (`autoComplete="new-password"`, `showStrength`). La règle d'acceptation reste celle du
 * schéma (`isStrongPassword` d'adr-misc). Les libellés (bouton, jauge, niveaux) se
 * remplacent par les props `toggleLabel`, `strengthLabel`, `strengthLevels` et
 * `formatStrength`.
 *
 * @typeParam TValues - Valeurs du formulaire.
 * @typeParam TName - Chemin du champ.
 * @param props - Voir {@link IRHFPasswordFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * <RHFPasswordField name="password" label="Mot de passe" autoComplete="new-password" showStrength />
 * ```
 * @since 0.3.0
 */
export function RHFPasswordField<TValues extends FieldValues, TName extends FieldPath<TValues>>(
  props: IRHFPasswordFieldProps<TValues, TName>,
): ReactElement {
  const fieldProps = useRHFFieldProps(props);
  const state = useFormField(fieldProps);
  const [visible, setVisible] = useState(false);
  const { showStrength } = fieldProps;
  const password = textOf(state.field.value);
  const toggle = (
    <InputAdornment position="end">
      <IconButton
        aria-label={fieldProps.toggleLabel ?? "Afficher le mot de passe"}
        aria-pressed={visible}
        onClick={() => {
          setVisible(!visible);
        }}
        edge="end"
      >
        <IconSwap from={<VisibilityIcon />} to={<VisibilityOffIcon />} active={visible} />
      </IconButton>
    </InputAdornment>
  );
  return (
    <TextField
      {...textFieldPropsOf(fieldProps, state, {
        htmlInput: {
          autoComplete: fieldProps.autoComplete ?? "current-password",
          spellCheck: false,
        },
        input: { endAdornment: toggle },
        helperText: showStrength ? (
          <StrengthMeter
            helperText={state.helperText}
            password={password}
            rules={typeof showStrength === "object" ? showStrength : {}}
            label={fieldProps.strengthLabel ?? "Robustesse du mot de passe"}
            levels={fieldProps.strengthLevels ?? STRENGTH_LEVELS}
            format={fieldProps.formatStrength ?? defaultFormatStrength}
          />
        ) : undefined,
      })}
      type={visible ? "text" : "password"}
    />
  );
}
