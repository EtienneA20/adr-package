import { parseNumber } from "@etiennea20/adr-misc";
import { InputAdornment, TextField } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { type KeyboardEvent, type ReactElement, type ReactNode, useState } from "react";

/**
 * Props de {@link NumberField}.
 *
 * @example
 * ```tsx
 * const props: INumberFieldProps = { label: "Largeur", value: 120, onCommit: setWidth, unit: "mm" };
 * ```
 * @since 0.7.0
 */
export interface INumberFieldProps {
  /** Libellé visible (aussi nom accessible du champ). */
  label: ReactNode;
  /** Valeur courante ; `null` affiche un champ vide. */
  value: number | null;
  /**
   * Appelé à la validation (sortie du champ ou Entrée), seulement si la valeur a changé : une
   * saisie donne un seul appel, pas un par frappe.
   */
  onCommit: (value: number | null) => void;
  /** Valeur minimale : une saisie inférieure est ramenée à ce minimum à la validation. */
  min?: number | undefined;
  /** Valeur maximale : une saisie supérieure est ramenée à ce maximum à la validation. */
  max?: number | undefined;
  /** Nombre maximal de décimales : la valeur est arrondie à l'affichage et à la validation. */
  decimals?: number | undefined;
  /**
   * Pas des flèches haut et bas (Maj : dix pas). Avec lui, le champ est un `spinbutton` ; sans
   * lui, les flèches n'agissent pas. La valeur atteinte est validée comme une saisie, à la
   * sortie du champ ou sur Entrée. Depuis 0.8.0.
   */
  step?: number | undefined;
  /** Unité affichée à la fin du champ (« mm », « € », « % »). */
  unit?: ReactNode;
  /** Accepte un champ vide, validé comme `null`. Par défaut `false` : un champ vide est refusé. */
  allowEmpty?: boolean | undefined;
  /**
   * Séparateur décimal affiché. Par défaut `","`. La saisie accepte toujours la virgule et le
   * point.
   */
  decimalSeparator?: "," | "." | undefined;
  /** Message affiché sous une saisie illisible. Par défaut « Saisissez un nombre. ». */
  invalidMessage?: string | undefined;
  /** Aide affichée sous le champ (remplacée par le message d'erreur d'une saisie illisible). */
  helperText?: ReactNode;
  /** Champ désactivé. */
  disabled?: boolean | undefined;
  /** Champ obligatoire (astérisque et `aria-required`). */
  required?: boolean | undefined;
  /** Taille MUI du champ. */
  size?: "small" | "medium" | undefined;
  /** Occupe toute la largeur disponible. Par défaut `true`. */
  fullWidth?: boolean | undefined;
  /** Attribut `name` du champ natif. */
  name?: string | undefined;
  /** Identifiant du champ natif (généré sinon). */
  id?: string | undefined;
  /** Styles MUI du champ. */
  sx?: SxProps<Theme> | undefined;
}

/** Message par défaut d'une saisie illisible. */
const INVALID_MESSAGE = "Saisissez un nombre.";

/** Lecture d'une saisie : un nombre, un champ vide, ou un texte illisible. */
type Reading = number | "empty" | "invalid";

/**
 * Lit une saisie : virgule ou point, espaces ignorés, séparateur final toléré (« 4, »).
 *
 * @param text - Texte saisi.
 * @returns Le nombre, `"empty"` ou `"invalid"`.
 */
function read(text: string): Reading {
  const compact = text.replace(/\s/g, "");
  if (compact === "") return "empty";
  return parseNumber(compact.replace(/[.,]$/, "")) ?? "invalid";
}

/**
 * Ramène une valeur entre ses bornes et l'arrondit.
 *
 * @param value - Valeur saisie.
 * @param props - Bornes et décimales.
 * @returns La valeur ajustée.
 */
function adjust(value: number, props: INumberFieldProps): number {
  const bounded = Math.min(Math.max(value, props.min ?? -Infinity), props.max ?? Infinity);
  if (props.decimals === undefined) return bounded;
  const factor = 10 ** props.decimals;
  return Math.round(bounded * factor) / factor + 0;
}

/**
 * Texte affiché pour une valeur.
 *
 * @param value - Valeur.
 * @param props - Décimales et séparateur.
 * @returns Le texte.
 */
function display(value: number | null, props: INumberFieldProps): string {
  if (value === null || !Number.isFinite(value)) return "";
  const shown = props.decimals === undefined ? value : Number(value.toFixed(props.decimals)) + 0;
  return String(shown).replace(".", props.decimalSeparator ?? ",");
}

/** Direction de chaque flèche. */
const ARROWS: Readonly<Partial<Record<string, 1 | -1>>> = { ArrowUp: 1, ArrowDown: -1 };

/**
 * Attributs du champ natif : clavier virtuel, et rôle `spinbutton` quand les flèches agissent.
 *
 * @param props - Props du champ.
 * @param current - Valeur lue dans le champ, ou `undefined` s'il n'en contient pas.
 * @returns Les attributs.
 */
function inputAttributes(props: INumberFieldProps, current: number | undefined) {
  const inputMode = props.decimals === 0 ? ("numeric" as const) : ("decimal" as const);
  if (props.step === undefined) return { inputMode };
  return {
    inputMode,
    role: "spinbutton",
    "aria-valuenow": current,
    "aria-valuemin": props.min,
    "aria-valuemax": props.max,
  };
}

/**
 * Attributs transmis tels quels au `TextField`.
 *
 * @param props - Props du champ.
 * @returns Les attributs.
 */
function passthrough(props: INumberFieldProps) {
  return {
    id: props.id,
    name: props.name,
    label: props.label,
    size: props.size,
    fullWidth: props.fullWidth ?? true,
    disabled: props.disabled,
    required: props.required,
    sx: props.sx,
  };
}

/**
 * Unité affichée à la fin du champ.
 *
 * @param unit - Unité.
 * @returns Les attributs de l'élément d'entrée.
 */
function unitAdornment(unit: INumberFieldProps["unit"]) {
  if (unit === undefined) return {};
  return { endAdornment: <InputAdornment position="end">{unit}</InputAdornment> };
}

/**
 * Champ numérique contrôlé, hors formulaire : il affiche la valeur courante, garde la saisie en
 * cours, et ne la valide qu'à la sortie du champ ou sur Entrée. Échap rétablit la valeur. Une
 * saisie illisible reste affichée, marquée invalide, sans être validée.
 *
 * À utiliser quand chaque validation déclenche une action (commande annulable, requête,
 * recalcul coûteux) : panneau d'inspecteur, réglage, filtre. Dans un formulaire
 * react-hook-form, utiliser `RHFNumberField` (`@etiennea20/adr-react/form`). Le champ n'utilise
 * pas `type="number"` : il accepte la virgule et ne change pas à la molette.
 *
 * @param props - Voir {@link INumberFieldProps}.
 * @returns Le champ.
 * @example
 * ```tsx
 * const [width, setWidth] = useState<number | null>(120);
 * <NumberField label="Largeur" value={width} onCommit={setWidth} unit="mm" min={10} decimals={1} />;
 * ```
 * @since 0.7.0
 */
export function NumberField(props: INumberFieldProps): ReactElement {
  const { value, onCommit, allowEmpty = false } = props;
  const [draft, setDraft] = useState<string>();
  const reading = draft === undefined ? undefined : read(draft);
  const invalid = reading === "invalid" || (reading === "empty" && !allowEmpty);
  const current = typeof reading === "number" ? reading : (value ?? undefined);

  const commit = (): void => {
    if (reading === undefined || invalid) return;
    setDraft(undefined);
    const next = reading === "empty" ? null : adjust(reading, props);
    if (next !== value) onCommit(next);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") commit();
    if (event.key === "Escape") setDraft(undefined);
    const direction = ARROWS[event.key];
    if (direction === undefined || props.step === undefined) return;
    event.preventDefault();
    const delta = direction * props.step * (event.shiftKey ? 10 : 1);
    // Dix décimales : 0,1 + 0,2 s'affiche « 0,3 ».
    const next = Number(((current ?? 0) + delta).toFixed(10));
    setDraft(display(adjust(next, props), props));
  };

  return (
    <TextField
      {...passthrough(props)}
      value={draft ?? display(value, props)}
      error={invalid}
      helperText={invalid ? (props.invalidMessage ?? INVALID_MESSAGE) : props.helperText}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={commit}
      slotProps={{
        htmlInput: { ...inputAttributes(props, current), onKeyDown },
        input: unitAdornment(props.unit),
      }}
    />
  );
}
