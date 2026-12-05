import { formatDateTime } from "@etiennea20/adr-misc";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link DateTimeText}.
 *
 * @example
 * ```tsx
 * const props: IDateTimeTextProps = { value: null, fallback: "Non renseigné" };
 * ```
 * @since 0.3.0
 */
export interface IDateTimeTextProps {
  /** Instant à afficher (texte ISO 8601, horodatage ou `Date`). `null` ou une valeur invalide affichent `fallback`. */
  value: string | number | Date | null | undefined;
  /** Format dayjs. Par défaut : `DD/MM/YYYY HH:mm`. */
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
 * Affiche une date et une heure au format français (JJ/MM/AAAA HH:mm, heure locale) dans un élément `<time>` ; sans valeur (ou valeur invalide), affiche `fallback` (« — »).
 *
 * À utiliser pour un instant (création, dernière modification, rendez-vous). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les
 * exports et les messages.
 *
 * @param props - Voir {@link IDateTimeTextProps}.
 * @returns Le texte formaté.
 * @example
 * ```tsx
 * <DateTimeText value="2026-03-10T14:30:00" /> // 10/03/2026 14:30
 * ```
 * @since 0.3.0
 */
export function DateTimeText({ value, format, fallback = "—" }: IDateTimeTextProps): ReactElement {
  const text = value === null || value === undefined ? "" : formatDateTime(value, { format });
  if (text === "" || value === null || value === undefined) return <>{fallback}</>;
  return <time dateTime={isoOf(value)}>{text}</time>;
}
