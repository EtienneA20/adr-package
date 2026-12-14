/**
 * Position sur un tracé : sur le segment qui part de l'ancre `anchorId`, au paramètre `t`.
 *
 * Reste valable quand on ajoute ou retire des ancres ailleurs ; les opérations qui touchent le
 * segment fournissent `remapLocation` pour la reporter. `t = 0` désigne l'ancre elle-même
 * (seule position valable pour la dernière ancre d'un tracé ouvert).
 *
 * @example
 * ```ts
 * const middle: IPathLocation = { anchorId: "a1", t: 0.5 };
 * samplePath(path, middle).point;
 * ```
 * @since 0.1.0
 */
export interface IPathLocation {
  /** Identifiant de l'ancre de départ du segment. */
  readonly anchorId: string;
  /** Paramètre sur le segment, dans [0, 1]. */
  readonly t: number;
}

/**
 * Repère nommé attaché à un tracé (point de jonction, début d'un bord…), utilisé pour
 * assembler des pièces et poser des cotes.
 *
 * @example
 * ```ts
 * const junction: INamedPoint = { name: "junction", location: { anchorId: "a4", t: 0 } };
 * ```
 * @since 0.1.0
 */
export interface INamedPoint {
  /** Nom du repère, unique dans la pièce. */
  readonly name: string;
  /** Position sur le tracé. */
  readonly location: IPathLocation;
}

/**
 * Portion nommée d'un tracé (un bord travaillé, une zone décorée…) entre deux positions,
 * dans le sens de parcours.
 *
 * Sur un tracé fermé, la portion peut passer par la fermeture (`end` avant `start`). Les deux
 * positions sont sur le même tracé.
 *
 * @example
 * ```ts
 * const edge: IEdgeRange = {
 *   name: "edge",
 *   start: { anchorId: "a2", t: 0 },
 *   end: { anchorId: "a5", t: 0.5 },
 * };
 * ```
 * @since 0.1.0
 */
export interface IEdgeRange {
  /** Nom de la portion, unique dans la pièce. */
  readonly name: string;
  /** Début, inclus. */
  readonly start: IPathLocation;
  /** Fin, incluse. */
  readonly end: IPathLocation;
}
