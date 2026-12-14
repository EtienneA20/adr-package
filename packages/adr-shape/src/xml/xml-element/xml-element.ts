/**
 * Élément XML lu par `parseXml`. Le texte n'est pas gardé : l'import SVG n'en a pas besoin.
 * Les attributs sont dans une `Map` (et non un objet) pour qu'un nom comme `__proto__` reste
 * une simple clé.
 *
 * @internal
 */
export interface IXmlElement {
  /** Nom qualifié, tel qu'écrit (`path`, `svg:path`, `inkscape:label`…). */
  readonly name: string;
  /** Attributs, valeurs décodées. */
  readonly attributes: ReadonlyMap<string, string>;
  /** Éléments enfants, dans l'ordre du document. */
  readonly children: readonly IXmlElement[];
}
