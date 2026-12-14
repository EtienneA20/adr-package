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
