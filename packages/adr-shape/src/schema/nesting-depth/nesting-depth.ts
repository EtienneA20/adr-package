/**
 * Niveaux d'imbrication acceptés dans des métadonnées libres (moins que `serializeDocument`, qui
 * compte aussi les niveaux du document : un document accepté peut toujours être enregistré).
 *
 * @internal
 */
export const MAX_METADATA_DEPTH = 100;

/**
 * Niveaux d'imbrication acceptés dans une commande (une commande groupée dans une autre en
 * ajoute deux).
 *
 * @internal
 */
export const MAX_COMMAND_DEPTH = 150;

/**
 * Indique si une valeur JSON a au plus `max` niveaux d'objets et de tableaux imbriqués. Sans
 * récursion : c'est justement une valeur trop profonde qui épuiserait la pile (`RangeError`).
 *
 * @param value - Valeur.
 * @param max - Nombre maximal de niveaux.
 * @returns `true` si la valeur est assez plate.
 * @internal
 */
export function isWithinDepth(value: unknown, max: number): boolean {
  const stack = [{ value, depth: 1 }];
  for (let item = stack.pop(); item; item = stack.pop()) {
    const { value: current, depth } = item;
    if (typeof current !== "object" || current === null) continue;
    if (depth > max) return false;
    for (const child of Object.values(current)) stack.push({ value: child, depth: depth + 1 });
  }
  return true;
}
