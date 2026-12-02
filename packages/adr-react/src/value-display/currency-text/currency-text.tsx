import { formatCurrency } from "@etiennea20/adr-misc";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link CurrencyText}.
 *
 * @example
 * ```tsx
 * const props: ICurrencyTextProps = { value: null, fallback: "Non renseigné" };
 * ```
 * @since 0.3.0
 */
export interface ICurrencyTextProps {
  /** Montant, en unités (12,5 pour 12,50 €). `null` ou une valeur invalide affichent `fallback`. */
  value: number | null | undefined;
  /** Code ISO 4217 de la monnaie. Par défaut : `EUR`. */
  currency?: string | undefined;
  /** Nombre de décimales. Par défaut : celui de la monnaie. */
  fractionDigits?: number | undefined;
  /** Contenu affiché sans valeur. Par défaut : « — ». */
  fallback?: ReactNode;
}

/**
 * Affiche un montant au format français (« 1 234,50 € ») ; sans valeur (ou valeur invalide), affiche `fallback` (« — »).
 *
 * À utiliser pour un prix, une caution, un total. Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les
 * exports et les messages.
 *
 * @param props - Voir {@link ICurrencyTextProps}.
 * @returns Le texte formaté.
 * @example
 * ```tsx
 * <CurrencyText value={12.5} /> // 12,50 €
 * ```
 * @since 0.3.0
 */
export function CurrencyText({
  value,
  currency,
  fractionDigits,
  fallback = "—",
}: ICurrencyTextProps): ReactElement {
  const text =
    value === null || value === undefined
      ? ""
      : formatCurrency(value, { currency, fractionDigits });
  if (text === "" || value === null || value === undefined) return <>{fallback}</>;
  return <>{text}</>;
}
