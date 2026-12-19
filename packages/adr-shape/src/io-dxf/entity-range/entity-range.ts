import type { IDxfEntity, IDxfPair } from "../dxf-reader";

/** Plus grande valeur acceptée d'un rayon, d'un renflement, d'un nœud ou d'un poids. */
const MAX_VALUE = 1e12;

/**
 * Indique si une valeur lue est dans les limites : coordonnées (groupes 10 à 29) jusqu'à
 * `limit`, rayons et paramètres (40 à 59) jusqu'à `MAX_VALUE`. Une valeur qui n'est pas un nombre
 * est l'affaire du lecteur de l'entité.
 *
 * @param pair - Groupe.
 * @param limit - Plus grande coordonnée acceptée, dans l'unité du fichier.
 * @returns `true` dans les limites.
 */
function isPairWithin({ code, value }: IDxfPair, limit: number): boolean {
  if (code < 10 || code > 59 || (code > 29 && code < 40)) return true;
  return !(Math.abs(Number(value)) > (code < 30 ? limit : MAX_VALUE));
}

/**
 * Indique si les valeurs géométriques d'une entité, sommets compris, sont dans les limites :
 * sinon les calculs d'arc et de courbe déborderaient ou coûteraient sans borne.
 *
 * @param entity - Entité.
 * @param limit - Plus grande coordonnée acceptée, dans l'unité du fichier.
 * @returns `true` si tout est dans les limites.
 * @internal
 */
export function isEntityWithinRange({ pairs, vertices }: IDxfEntity, limit: number): boolean {
  return (
    pairs.every((pair) => isPairWithin(pair, limit)) &&
    vertices.every((vertex) => isEntityWithinRange(vertex, limit))
  );
}
