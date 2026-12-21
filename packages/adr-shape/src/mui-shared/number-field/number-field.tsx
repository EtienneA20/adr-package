import { NumberField as CommitNumberField } from "@etiennea20/adr-react/mui";
import type { ReactElement } from "react";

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
  /** Pas des flèches du clavier (1 par défaut ; Maj : dix pas). */
  readonly step?: number;
  /** Champ en lecture seule. */
  readonly disabled?: boolean;
}

/**
 * Champ numérique des panneaux, contrôlé par le document (D-033) : le `NumberField`
 * d'adr-react (validé à la sortie du champ ou sur Entrée, une seule commande donc une seule
 * entrée d'historique ; Échap rétablit ; saisie illisible signalée), avec la conversion des
 * longueurs entre l'unité d'affichage et le millimètre, et le séparateur décimal de la locale.
 * Une saisie qui ne change la longueur que sous la tolérance du cœur n'est pas validée.
 *
 * @param props - Voir {@link INumberFieldProps}.
 * @returns Le champ.
 * @internal
 */
export function NumberField(props: INumberFieldProps): ReactElement {
  const { label, value, onCommit, unit, suffix, decimals = 2, min, max, disabled } = props;
  const { step = 1 } = props;
  const locale = useShapeUiLocale();
  const shown = unit ? convertLength(value, ELengthUnit.MILLIMETER, unit) : value;
  return (
    <CommitNumberField
      label={label}
      size="small"
      value={shown}
      decimals={decimals}
      min={min}
      max={max}
      disabled={disabled}
      step={step}
      unit={unit ?? suffix}
      decimalSeparator={locale.editor.decimalSeparator === "." ? "." : ","}
      invalidMessage={locale.common.invalidNumber}
      onCommit={(next) => {
        if (next === null) return;
        const length = unit ? convertLength(next, unit, ELengthUnit.MILLIMETER) : next;
        if (!nearlyEqual(length, value)) onCommit(length);
      }}
    />
  );
}
