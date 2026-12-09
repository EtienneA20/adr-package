import { Column, is, type SQLWrapper } from "drizzle-orm";

import { type CriteriaValue, ListQueryConfigError } from "../../criteria";
import type { IDrizzleCriteriaOptions } from "../drizzle-criteria-options";

/**
 * Expression SQL d'un chemin de critères.
 *
 * @param options - Configuration Drizzle de la liste.
 * @param path - Chemin de colonne des critères.
 * @returns La colonne ou l'expression déclarée.
 * @throws {@link ListQueryConfigError} Si aucun chemin ne correspond (erreur de configuration
 * du serveur, jamais du client : les chemins viennent de la liste blanche du contrat).
 * @internal
 */
export function drizzleColumnOf(options: IDrizzleCriteriaOptions, path: string): SQLWrapper {
  const column = Object.hasOwn(options.columns, path) ? options.columns[path] : undefined;
  if (column === undefined) {
    throw new ListQueryConfigError(
      `Aucune colonne Drizzle déclarée pour le chemin « ${path} » (options.columns).`,
    );
  }
  return column;
}

/**
 * Date au format ISO 8601 d'une colonne texte : `AAAA-MM-JJ` pour une date à minuit UTC (valeur
 * venue d'un champ date du contrat), l'instant complet sinon.
 *
 * @param date - Date du critère.
 * @returns La date en texte, comparable à une date ISO stockée en texte.
 */
function isoText(date: Date): string {
  const iso = date.toISOString();
  return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso;
}

/**
 * Valeur à lier pour une colonne. Pourquoi : les critères portent des `Date`, qu'une colonne
 * Drizzle de type date convertit elle-même, mais que SQLite ne sait pas lier telle quelle
 * (colonne texte, expression SQL) : elles passent alors en texte ISO, l'ordre lexicographique
 * des dates ISO étant leur ordre chronologique.
 *
 * @param target - Colonne ou expression comparée.
 * @param value - Valeur du critère.
 * @returns La valeur à lier.
 * @internal
 */
export function drizzleValueOf(
  target: SQLWrapper,
  value: CriteriaValue,
): string | number | boolean | Date {
  if (!(value instanceof Date)) return value as string | number | boolean;
  return is(target, Column) && target.dataType === "date" ? value : isoText(value);
}
