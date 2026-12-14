import type { IAnchor } from "../anchor";

/**
 * Tracé : suite d'ancres reliées par des segments de Bézier cubiques.
 *
 * Le segment `i` va de l'ancre `i` à l'ancre `i + 1` ; un tracé fermé a en plus un segment de
 * la dernière ancre à la première. Une droite est un segment à poignées nulles.
 *
 * @example
 * ```ts
 * const triangle = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(0, 10)]);
 * triangle.closed; // true
 * ```
 * @since 0.1.0
 */
export interface IPath {
  /** Ancres, dans le sens de parcours. */
  readonly anchors: readonly IAnchor[];
  /** Fermé : un segment relie la dernière ancre à la première. */
  readonly closed: boolean;
}

/**
 * Contour de pièce : un tracé extérieur fermé et des trous (tracés intérieurs fermés :
 * perçages, cavités, logements).
 *
 * Orientation normalisée : extérieur dans le sens trigonométrique, trous dans le sens
 * horaire (voir `normalizeOrientation`). Les identifiants d'ancre sont uniques dans tout le
 * contour.
 *
 * @example
 * ```ts
 * const plate = createContour(createRectanglePath(vec2(0, 0), 100, 50), [
 *   reversePath(createCirclePath(vec2(20, 25), 4)),
 * ]);
 * ```
 * @since 0.1.0
 */
export interface IContour {
  /** Tracé extérieur, fermé. */
  readonly outer: IPath;
  /** Trous, tracés fermés strictement intérieurs à `outer`. */
  readonly holes: readonly IPath[];
}
