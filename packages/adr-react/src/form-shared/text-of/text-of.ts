/**
 * Texte d'une valeur de champ : la chaîne elle-même, un nombre ou un booléen converti, `""`
 * pour toute autre valeur (`null`, `undefined`, objet). Le type des valeurs d'un formulaire
 * générique est inconnu à la compilation : ce helper évite de supposer que c'est une chaîne.
 *
 * @param value - Valeur du champ.
 * @returns Le texte.
 * @internal
 */
export function textOf(value: unknown): string {
  if (typeof value === "string") return value;
  return typeof value === "number" || typeof value === "boolean" ? String(value) : "";
}
