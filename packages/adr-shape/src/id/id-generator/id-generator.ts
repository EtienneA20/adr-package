/**
 * Générateur d'identifiants à utiliser : celui des options, sinon `crypto.randomUUID`
 * (disponible dans les navigateurs, les Web Workers et Node ≥ 19).
 *
 * @param options - Options de l'appelant (`createId` facultatif).
 * @returns Le générateur.
 * @internal
 */
export function idGeneratorOf(options: { readonly createId?: () => string }): () => string {
  return options.createId ?? (() => globalThis.crypto.randomUUID());
}
