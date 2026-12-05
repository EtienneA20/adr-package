import { formatBytes } from "@etiennea20/adr-misc";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link BytesText}.
 *
 * @example
 * ```tsx
 * const props: IBytesTextProps = { value: null, fallback: "Non renseigné" };
 * ```
 * @since 0.3.0
 */
export interface IBytesTextProps {
  /** Taille en octets. `null` ou une valeur invalide affichent `fallback`. */
  value: number | null | undefined;
  /** Nombre de décimales. Par défaut : celui d'adr-misc. */
  decimals?: number | undefined;
  /** Contenu affiché sans valeur. Par défaut : « — ». */
  fallback?: ReactNode;
}

/**
 * Affiche une taille de fichier en unités françaises (« 1,5 Mo ») ; sans valeur (ou valeur invalide), affiche `fallback` (« — »).
 *
 * À utiliser pour la taille d'un fichier, d'un export ou d'un quota. Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les
 * exports et les messages.
 *
 * @param props - Voir {@link IBytesTextProps}.
 * @returns Le texte formaté.
 * @example
 * ```tsx
 * <BytesText value={1_500_000} /> // 1,5 Mo
 * ```
 * @since 0.3.0
 */
export function BytesText({ value, decimals, fallback = "—" }: IBytesTextProps): ReactElement {
  const text = value === null || value === undefined ? "" : formatBytes(value, { decimals });
  if (text === "" || value === null || value === undefined) return <>{fallback}</>;
  return <>{text}</>;
}
