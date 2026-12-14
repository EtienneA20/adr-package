import type { ILine } from "../../transform";

/**
 * Axe de symétrie actif pendant l'édition d'une pièce : chaque modification d'une ancre est
 * reportée sur sa partenaire (voir {@link symmetricCommand}).
 *
 * @example
 * ```ts
 * const symmetry: ISymmetryAxis = {
 *   partId: "corps",
 *   axis: { point: vec2(0, 0), direction: vec2(0, 1) },
 * };
 * ```
 * @since 0.1.0
 */
export interface ISymmetryAxis {
  /** Pièce éditée symétriquement. */
  readonly partId: string;
  /** Axe, dans le repère de la pièce (mm) : il suit le placement de la pièce. */
  readonly axis: ILine;
}
