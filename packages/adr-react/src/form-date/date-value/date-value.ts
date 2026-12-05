import dayjs, { type Dayjs } from "dayjs";

/**
 * Formats texte des valeurs de date du package (alignés sur le contrat de liste : date seule
 * ISO 8601, heure sur 24 heures, date-heure ISO 8601 avec décalage horaire).
 *
 * @internal
 */
export const DATE_VALUE_FORMATS = {
  date: "YYYY-MM-DD",
  time: "HH:mm",
} as const;

/**
 * Dayjs d'une valeur texte du formulaire, ou `null` si elle est vide ou illisible.
 *
 * @param value - Valeur du formulaire.
 * @param format - Format de la valeur (absent : ISO 8601 complet).
 * @returns La date, ou `null`.
 * @internal
 */
export function toDayjs(value: unknown, format?: string): Dayjs | null {
  if (typeof value !== "string" || value === "") return null;
  const date = format === DATE_VALUE_FORMATS.time ? dayjs(`2000-01-01T${value}`) : dayjs(value);
  return date.isValid() ? date : null;
}

/**
 * Valeur texte d'une date choisie, ou `null` si elle est vide ou incomplète.
 *
 * @param date - Date renvoyée par le sélecteur.
 * @param format - Format voulu (absent : ISO 8601 avec décalage horaire).
 * @returns Le texte, ou `null`.
 * @internal
 */
export function fromDayjs(date: Dayjs | null, format?: string): string | null {
  if (!date?.isValid()) return null;
  return format === undefined ? date.format() : date.format(format);
}
