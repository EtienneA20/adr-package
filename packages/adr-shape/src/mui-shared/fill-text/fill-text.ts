/**
 * Remplit un gabarit de la locale : `{name}` devient `values.name`. Une variable inconnue reste
 * telle quelle, pour qu'un oubli se voie à l'écran.
 *
 * @param template - Gabarit (« Supprimer `{name}` »).
 * @param values - Valeurs des variables.
 * @returns Le texte rempli.
 * @example
 * ```ts
 * fillText("Étape {index} sur {count}", { index: 2, count: 3 }); // "Étape 2 sur 3"
 * ```
 * @internal
 */
export function fillText(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
