/**
 * Option commune aux fonctions qui créent des ancres : la façon de produire leurs
 * identifiants.
 *
 * @example
 * ```ts
 * let next = 0;
 * createCirclePath(vec2(0, 0), 5, { createId: () => `a${String(next++)}` });
 * ```
 * @since 0.1.0
 */
export interface IIdOptions {
  /**
   * Générateur d'identifiants uniques (défaut : `crypto.randomUUID()`). À fournir pour des
   * identifiants courts ou déterministes (tests, documents reproductibles).
   */
  readonly createId?: () => string;
}

/**
 * Générateur d'identifiants à utiliser : celui des options, sinon `crypto.randomUUID`
 * (disponible dans les navigateurs, les Web Workers et Node ≥ 19).
 *
 * @param options - Options de l'appelant.
 * @returns Le générateur.
 * @internal
 */
export function idGeneratorOf(options: IIdOptions): () => string {
  return options.createId ?? (() => globalThis.crypto.randomUUID());
}
