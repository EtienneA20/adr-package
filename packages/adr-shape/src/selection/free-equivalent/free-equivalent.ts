import { freePlacement, type IFreePlacement } from "../../document";
import { type IMatrix2D, isMirroring } from "../../transform";
import { vec2 } from "../../vector";

/**
 * Placement libre qui reproduit une matrice de placement. Ces matrices valent R(θ) ou
 * R(θ)·S(-1, 1) (miroir), à une échelle uniforme près, ignorée : la première colonne donne θ.
 *
 * @param matrix - Matrice pièce → document.
 * @returns Le placement libre.
 * @internal
 */
export function freeEquivalent(matrix: IMatrix2D): IFreePlacement {
  const mirrored = isMirroring(matrix);
  const rotation = mirrored ? Math.atan2(-matrix.b, -matrix.a) : Math.atan2(matrix.b, matrix.a);
  return freePlacement(vec2(matrix.e, matrix.f), rotation, mirrored);
}
