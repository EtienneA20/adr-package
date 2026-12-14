/**
 * Nom local d'un élément SVG : sans le préfixe `svg:` ; un élément d'un autre espace de noms
 * (`inkscape:…`, `sodipodi:…`), propre à un logiciel, n'en a pas.
 *
 * @param name - Nom qualifié.
 * @returns Le nom local, ou `undefined` pour un élément étranger.
 * @internal
 */
export function svgElementName(name: string): string | undefined {
  const colon = name.indexOf(":");
  if (colon === -1) return name;
  return name.slice(0, colon) === "svg" ? name.slice(colon + 1) : undefined;
}

/**
 * Désignation d'un élément dans un avertissement : nom, suivi de `#id` s'il en a un.
 *
 * @param name - Nom local.
 * @param id - Attribut `id`, ou `undefined`.
 * @returns La désignation.
 * @internal
 */
export function svgElementLabel(name: string, id: string | undefined): string {
  return id === undefined ? name : `${name}#${id}`;
}
