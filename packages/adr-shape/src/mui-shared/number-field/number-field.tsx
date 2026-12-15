import { InputAdornment, TextField } from "@mui/material";
import { type KeyboardEvent, type ReactElement, useState } from "react";

import { useShapeUiLocale } from "../../mui-theme";
import { convertLength, ELengthUnit, nearlyEqual } from "../../units";

/**
 * Props de {@link NumberField}.
 *
 * @internal
 */
export interface INumberFieldProps {
  /** Libellé visible (aussi nom accessible). */
  readonly label: string;
  /** Valeur courante (en millimètres si `unit` est donnée). */
  readonly value: number;
  /** Appelé à la validation (sortie du champ ou Entrée) si la valeur a changé. */
  readonly onCommit: (value: number) => void;
  /** Unité d'affichage d'une longueur : la saisie est convertie en millimètres. */
  readonly unit?: ELengthUnit;
  /** Suffixe affiché sans conversion (« ° », « % »). */
  readonly suffix?: string;
  /** Décimales affichées (2 par défaut). */
  readonly decimals?: number;
  /** Borne basse (en unité d'affichage) : une saisie plus petite est ramenée à elle. */
  readonly min?: number;
  /** Borne haute (en unité d'affichage). */
  readonly max?: number;
  /** Champ en lecture seule. */
  readonly disabled?: boolean;
}

/**
 * Lit un nombre saisi avec une virgule ou un point.
 *
 * @param text - Texte saisi.
 * @returns Le nombre, ou `undefined` si le texte n'en est pas un.
 */
function parseNumber(text: string): number | undefined {
  const normalized = text.trim().replace(/\s/g, "").replace(",", ".");
  if (normalized === "") return undefined;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : undefined;
}

/**
 * Formate un nombre avec le séparateur décimal de la locale, sans zéros inutiles.
 *
 * @param value - Nombre.
 * @param decimals - Décimales au plus.
 * @param separator - Séparateur décimal.
 * @returns Le texte affiché.
 */
function formatNumber(value: number, decimals: number, separator: string): string {
  return String(Number(value.toFixed(decimals)) + 0).replace(".", separator);
}

/**
 * Champ numérique des panneaux, contrôlé par le document (D-033) : il affiche la valeur
 * courante, garde la saisie en cours, et ne valide qu'à la sortie du champ ou sur Entrée (une
 * seule commande, donc une seule entrée d'historique). Échap rétablit la valeur. Une saisie
 * illisible reste affichée, marquée invalide, avec un message.
 *
 * @param props - Voir {@link INumberFieldProps}.
 * @returns Le champ.
 * @internal
 */
export function NumberField(props: INumberFieldProps): ReactElement {
  const { label, value, onCommit, unit, suffix, decimals = 2, min, max, disabled } = props;
  const locale = useShapeUiLocale();
  const separator = locale.editor.decimalSeparator;
  const shown = unit ? convertLength(value, ELengthUnit.MILLIMETER, unit) : value;
  const [draft, setDraft] = useState<string>();
  const parsed = draft === undefined ? shown : parseNumber(draft);
  const invalid = parsed === undefined;

  const commit = (): void => {
    if (draft === undefined || parsed === undefined) return;
    setDraft(undefined);
    const bounded = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, parsed));
    const next = unit ? convertLength(bounded, unit, ELengthUnit.MILLIMETER) : bounded;
    if (!nearlyEqual(next, value)) onCommit(next);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") commit();
    if (event.key === "Escape") setDraft(undefined);
  };
  const adornment = unit ?? suffix;

  return (
    <TextField
      label={label}
      size="small"
      fullWidth
      disabled={disabled}
      value={draft ?? formatNumber(shown, decimals, separator)}
      error={invalid}
      helperText={invalid ? locale.common.invalidNumber : undefined}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={commit}
      slotProps={{
        htmlInput: { inputMode: "decimal", onKeyDown },
        input: adornment
          ? { endAdornment: <InputAdornment position="end">{adornment}</InputAdornment> }
          : {},
      }}
    />
  );
}
