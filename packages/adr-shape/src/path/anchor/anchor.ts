import type { IVec2 } from "../../vector";
import type { EAnchorKind } from "../anchor-kind";

/**
 * Origine circulaire du segment qui part d'une ancre.
 *
 * Posée par `createCirclePath`, `createArcPath` et `createRectanglePath` (coins arrondis) :
 * l'export s'en sert pour écrire de vrais arcs (DXF ARC / CIRCLE, SVG `A`) sans détection
 * heuristique. Toute modification d'une des deux ancres du segment, ou d'une de leurs
 * poignées, la supprime ; une transformation qui conserve les cercles (translation,
 * rotation, échelle uniforme, symétrie) la transforme.
 *
 * @example
 * ```ts
 * const quarter: IArcOrigin = { center: vec2(0, 0), radius: 10, startAngle: 0, sweepAngle: Math.PI / 2 };
 * ```
 * @since 0.1.0
 */
export interface IArcOrigin {
  /** Centre du cercle (mm). */
  readonly center: IVec2;
  /** Rayon (mm), strictement positif. */
  readonly radius: number;
  /** Angle polaire du départ du segment (radians). */
  readonly startAngle: number;
  /** Balayage signé du segment (radians) : positif dans le sens trigonométrique. */
  readonly sweepAngle: number;
}

/**
 * Ancre d'un tracé : point de passage et ses deux poignées de Bézier.
 *
 * Les poignées sont **relatives** à la position : déplacer l'ancre les emporte. Une poignée
 * nulle donne un départ ou une arrivée en ligne droite.
 *
 * @example
 * ```ts
 * const anchor: IAnchor = {
 *   id: "a1",
 *   position: vec2(10, 0),
 *   handleIn: vec2(0, -5),
 *   handleOut: vec2(0, 5),
 *   kind: EAnchorKind.SYMMETRIC,
 * };
 * ```
 * @since 0.1.0
 */
export interface IAnchor {
  /** Identifiant stable, unique dans son contour : les positions (`IPathLocation`) s'y réfèrent. */
  readonly id: string;
  /** Position (mm). */
  readonly position: IVec2;
  /** Poignée entrante, relative à `position`. */
  readonly handleIn: IVec2;
  /** Poignée sortante, relative à `position`. */
  readonly handleOut: IVec2;
  /** Contrainte des poignées pendant l'édition. */
  readonly kind: EAnchorKind;
  /** Origine circulaire du segment qui part de cette ancre, s'il en a une. */
  readonly arc?: IArcOrigin;
  /**
   * Verrou dans l'éditeur : l'ancre reste sélectionnable, mais n'est plus déplacée, supprimée
   * ni convertie, et ses poignées ne changent plus (absent : déverrouillée).
   */
  readonly locked?: boolean;
}
