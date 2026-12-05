import { formatPercent } from "@etiennea20/adr-misc";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link PercentText}.
 *
 * @example
 * ```tsx
 * const props: IPercentTextProps = { value: null, fallback: "Non renseigné" };
 * ```
 * @since 0.3.0
 */
export interface IPercentTextProps {
  /** Proportion entre 0 et 1 (0,125 pour 12,5 %). `null` ou une valeur invalide affichent `fallback`. */
  value: number | null | undefined;
  /** Nombre minimal de décimales. */
  minimumFractionDigits?: number | undefined;
  /** Nombre maximal de décimales. */
  maximumFractionDigits?: number | undefined;
  /** Contenu affiché sans valeur. Par défaut : « — ». */
  fallback?: ReactNode;
}

/**
 * Affiche une proportion en pourcentage au format français (« 12,5 % ») ; sans valeur (ou valeur invalide), affiche `fallback` (« — »).
 *
 * À utiliser pour un taux, une progression. Attention : la valeur est une fraction, pas un pourcentage (contrairement à `RHFPercentField`). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les
 * exports et les messages.
 *
 * @param props - Voir {@link IPercentTextProps}.
 * @returns Le texte formaté.
 * @example
 * ```tsx
 * <PercentText value={0.125} maximumFractionDigits={1} /> // 12,5 %
 * ```
 * @since 0.3.0
 */
export function PercentText({
  value,
  minimumFractionDigits,
  maximumFractionDigits,
  fallback = "—",
}: IPercentTextProps): ReactElement {
  const text =
    value === null || value === undefined
      ? ""
      : formatPercent(value, { minimumFractionDigits, maximumFractionDigits });
  if (text === "" || value === null || value === undefined) return <>{fallback}</>;
  return <>{text}</>;
}
