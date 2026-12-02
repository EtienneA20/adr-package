import { formatDateTime, formatRelativeTime } from "@etiennea20/adr-misc";
import type { ReactElement, ReactNode } from "react";

/**
 * Props de {@link RelativeTimeText}.
 *
 * @example
 * ```tsx
 * const props: IRelativeTimeTextProps = { value: null, fallback: "Non renseigné" };
 * ```
 * @since 0.3.0
 */
export interface IRelativeTimeTextProps {
  /** Instant à situer par rapport à maintenant. `null` ou une valeur invalide affichent `fallback`. */
  value: string | number | Date | null | undefined;
  /** Instant de référence. Par défaut : maintenant (utile pour les tests). */
  now?: string | number | Date | undefined;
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
 * Affiche un instant relatif à maintenant (« il y a 3 jours », « dans 2 heures »), avec la date exacte en info-bulle native (`title`) et dans `<time datetime>` ; sans valeur (ou valeur invalide), affiche `fallback` (« — »).
 *
 * À utiliser pour une information récente dont l'ordre de grandeur suffit (dernière activité, commentaire). Le formatage est celui d'`@etiennea20/adr-misc` : identique dans les listes, les
 * exports et les messages.
 *
 * @param props - Voir {@link IRelativeTimeTextProps}.
 * @returns Le texte formaté.
 * @example
 * ```tsx
 * <RelativeTimeText value={book.updatedAt} /> // « il y a 2 jours »
 * ```
 * @since 0.3.0
 */
export function RelativeTimeText({
  value,
  now,
  fallback = "—",
}: IRelativeTimeTextProps): ReactElement {
  const text = value === null || value === undefined ? "" : formatRelativeTime(value, { now });
  if (text === "" || value === null || value === undefined) return <>{fallback}</>;
  return (
    <time dateTime={isoOf(value)} title={formatDateTime(value)}>
      {text}
    </time>
  );
}
