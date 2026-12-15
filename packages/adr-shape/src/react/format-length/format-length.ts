import { convertLength, ELengthUnit } from "../../units";

/**
 * Longueur annoncée : convertie dans l'unité d'affichage, deux décimales au plus, avec son
 * unité (« 12,5 mm »).
 *
 * @param value - Longueur (mm).
 * @param unit - Unité d'affichage.
 * @param decimalSeparator - Séparateur décimal.
 * @returns Le texte.
 * @internal
 */
export function formatLength(value: number, unit: ELengthUnit, decimalSeparator: string): string {
  const shown = Number(convertLength(value, ELengthUnit.MILLIMETER, unit).toFixed(2)) + 0;
  return `${String(shown).replace(".", decimalSeparator)} ${unit}`;
}
