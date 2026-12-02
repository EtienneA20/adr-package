import { formatNumber } from "@etiennea20/adr-misc";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link NumberText}.
 *
 * @example
 * ```tsx
 * const props: INumberTextProps = { value: null, fallback: "Non renseigné" };
 * ```
 * @since 0.3.0
 */
export interface INumberTextProps {
  /** Nombre à afficher. `null` ou une valeur invalide affichent `fallback`. */
  value: number | null | undefined;
  /** Nombre minimal de décimales. */
  minimumFractionDigits?: number | undefined;
  /** Nombre maximal de décimales. */
  maximumFractionDigits?: number | undefined;
  /** Unité ajoutée après le nombre, séparée par une espace insécable (« kg »). */
  unit?: string | undefined;
  /** Contenu affiché sans valeur. Par défaut : « — ». */
  fallback?: ReactNode;
}

/**
 * Affiche un nombre au format français (espace des milliers, virgule décimale), avec une unité facultative ; sans valeur (ou valeur invalide), affiche `fallback` (« — »).
 *
 * À utiliser pour une quantité ou une mesure ; pour un montant : `CurrencyText`, une proportion : `PercentText`. Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les
 * exports et les messages.
 *
 * @param props - Voir {@link INumberTextProps}.
 * @returns Le texte formaté.
 * @example
 * ```tsx
 * <NumberText value={1234.5} unit="pages" /> // 1 234,5 pages
 * ```
 * @since 0.3.0
 */
export function NumberText({
  value,
  minimumFractionDigits,
  maximumFractionDigits,
  unit,
  fallback = "—",
}: INumberTextProps): ReactElement {
  const text =
    value === null || value === undefined
      ? ""
      : formatNumber(value, { minimumFractionDigits, maximumFractionDigits });
  if (text === "" || value === null || value === undefined) return <>{fallback}</>;
  return <>{unit ? `${text}\u00a0${unit}` : text}</>;
}
