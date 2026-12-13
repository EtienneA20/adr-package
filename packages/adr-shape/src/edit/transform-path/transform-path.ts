import type { IArcOrigin, IContour, IPath } from "../../path";
import { applyToPoint, applyToVector, isMirroring, type IMatrix2D } from "../../transform";
import { EPSILON } from "../../units";
import { reversePath } from "../reverse-path";
import { withoutArc } from "../update-anchor";

/**
 * Vrai si la matrice est une similitude (rotation, translation, échelle uniforme, miroir) :
 * ses colonnes sont orthogonales et de même longueur, à `EPSILON` près relativement.
 *
 * @param matrix - Matrice.
 * @returns `true` pour une similitude non dégénérée.
 */
function isSimilarity(matrix: IMatrix2D): boolean {
  const { a, b, c, d } = matrix;
  const first = a * a + b * b;
  const second = c * c + d * d;
  return (
    first > EPSILON &&
    Math.abs(a * c + b * d) <= EPSILON * first &&
    Math.abs(first - second) <= EPSILON * first
  );
}

/**
 * Image d'une origine d'arc par une similitude : centre transformé, rayon mis à l'échelle,
 * angle de départ tourné, balayage inversé par un miroir.
 *
 * @param arc - Origine d'arc.
 * @param matrix - Similitude.
 * @returns L'origine d'arc transformée.
 */
function transformArc(arc: IArcOrigin, matrix: IMatrix2D): IArcOrigin {
  const { a, b, c, d } = matrix;
  const start = applyToVector(matrix, { x: Math.cos(arc.startAngle), y: Math.sin(arc.startAngle) });
  const mirrored = isMirroring(matrix);
  return {
    center: applyToPoint(matrix, arc.center),
    radius: arc.radius * Math.sqrt(Math.abs(a * d - b * c)),
    startAngle: Math.atan2(start.y, start.x),
    sweepAngle: mirrored ? -arc.sweepAngle : arc.sweepAngle,
  };
}

/**
 * Applique une transformation affine à un tracé (positions et poignées). Une similitude
 * transforme les origines d'arc ; toute autre matrice (échelle non uniforme, cisaillement)
 * les supprime, puisque l'image d'un cercle n'est plus un cercle. Le sens de parcours n'est
 * pas corrigé (voir `transformContour`).
 *
 * @param path - Tracé.
 * @param matrix - Transformation.
 * @returns Le tracé transformé.
 * @example
 * ```ts
 * const turned = transformPath(path, rotationMatrix(Math.PI / 2, pivot));
 * ```
 * @since 0.1.0
 */
export function transformPath(path: IPath, matrix: IMatrix2D): IPath {
  const similarity = isSimilarity(matrix);
  return {
    ...path,
    anchors: path.anchors.map((anchor) => {
      const moved = {
        ...withoutArc(anchor),
        position: applyToPoint(matrix, anchor.position),
        handleIn: applyToVector(matrix, anchor.handleIn),
        handleOut: applyToVector(matrix, anchor.handleOut),
      };
      return anchor.arc && similarity ? { ...moved, arc: transformArc(anchor.arc, matrix) } : moved;
    }),
  };
}

/**
 * Applique une transformation affine à un contour, puis rétablit l'orientation des tracés si
 * la matrice inverse les sens (miroir) : un contour bien orienté le reste.
 *
 * @param contour - Contour.
 * @param matrix - Transformation.
 * @returns Le contour transformé.
 * @example
 * ```ts
 * const flipped = transformContour(contour, mirrorMatrix({ point: vec2(0, 0), direction: vec2(0, 1) }));
 * ```
 * @since 0.1.0
 */
export function transformContour(contour: IContour, matrix: IMatrix2D): IContour {
  const apply = (path: IPath): IPath => {
    const moved = transformPath(path, matrix);
    return isMirroring(matrix) ? reversePath(moved) : moved;
  };
  return { outer: apply(contour.outer), holes: contour.holes.map(apply) };
}
