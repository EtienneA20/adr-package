import { formatDate } from "@etiennea20/adr-misc";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link DateText}.
 *
 * @example
 * ```tsx
 * const props: IDateTextProps = { value: null, fallback: "Non renseigné" };
 * ```
 * @since 0.3.0
 */
export interface IDateTextProps {
  /** Date à afficher (texte ISO 8601, horodatage ou `Date`). `null` ou une valeur invalide affichent `fallback`. */
  value: string | number | Date | null | undefined;
  /** Format dayjs. Par défaut : `DD/MM/YYYY`. */
  format?: string | undefined;
  /** Contenu affiché sans valeur. Par défaut : « — ». */
  fallback?: ReactNode;
}

/**
 * Valeur de l'attribut `datetime` : le texte ISO reçu, sinon la conversion ISO.
 *
 * @param value - Date reçue.
 * @returns Le texte ISO.
 */
function isoOf(value: string | number | Date): string {
  return typeof value === "string" ? value : new Date(value).toISOString();
}

/**
 * Affiche une date au format français (JJ/MM/AAAA) dans un élément `<time>` lisible par les machines ; sans valeur (ou valeur invalide), affiche `fallback` (« — »).
 *
 * À utiliser dans une liste, une fiche ou un tableau pour toute date sans heure (parution, échéance). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les
 * exports et les messages.
 *
 * @param props - Voir {@link IDateTextProps}.
 * @returns Le texte formaté.
 * @example
 * ```tsx
 * <DateText value="1965-08-01" /> // 01/08/1965
 * ```
 * @since 0.3.0
 */
export function DateText({ value, format, fallback = "—" }: IDateTextProps): ReactElement {
  const text = value === null || value === undefined ? "" : formatDate(value, { format });
  if (text === "" || value === null || value === undefined) return <>{fallback}</>;
  return <time dateTime={isoOf(value)}>{text}</time>;
}
