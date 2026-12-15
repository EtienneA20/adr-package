import { valueOf } from "../../assert";
import type { ICurveSample } from "../../bezier";
import { findPart, type IPart, type IShapeDocument, type PointRef } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { findPathOfAnchor, type IPath, type IPathLocation, samplePath } from "../../path";
import { applyToPoint, type IMatrix2D } from "../../transform";
import type { IVec2 } from "../../vector";

/**
 * Point de cote résolu : pièce, tracé, position et échantillon local, matrice de placement et
 * position dans le document.
 *
 * @internal
 */
export interface IPointRefSample {
  /** Pièce du point. */
  readonly part: IPart;
  /** Tracé du point. */
  readonly path: IPath;
  /** Position sur le tracé (celle du point nommé le cas échéant). */
  readonly location: IPathLocation;
  /** Échantillon du tracé au point, dans le repère de la pièce. */
  readonly sample: ICurveSample;
  /** Matrice pièce → document. */
  readonly matrix: IMatrix2D;
  /** Position dans le document (mm). */
  readonly world: IVec2;
}

/**
 * Position désignée par un point de cote, dans le repère de sa pièce.
 *
 * @param part - Pièce.
 * @param ref - Point de cote.
 * @returns La position sur le contour.
 * @throws {@link ShapeError} `NAMED_POINT_NOT_FOUND` si le point nommé n'existe pas.
 */
function refLocation(part: IPart, ref: PointRef): IPathLocation {
  if (!("namedPoint" in ref)) return ref.location;
  const point = part.namedPoints.find(({ name }) => name === ref.namedPoint);
  if (!point) {
    throw new ShapeError(
      EShapeErrorCode.NAMED_POINT_NOT_FOUND,
      `La pièce « ${part.name} » n'a pas de point nommé « ${ref.namedPoint} ».`,
      { partId: part.id, name: ref.namedPoint },
    );
  }
  return point.location;
}

/**
 * Résout un point de cote.
 *
 * @param document - Document.
 * @param ref - Point de cote.
 * @param matrices - Matrices de placement (`resolvePlacements`).
 * @returns Le point résolu.
 * @throws {@link ShapeError} `PART_NOT_FOUND`, `NAMED_POINT_NOT_FOUND` ou `ANCHOR_NOT_FOUND`
 * si la pièce, le point nommé ou l'ancre n'existe pas.
 * @internal
 */
export function pointRefSample(
  document: IShapeDocument,
  ref: PointRef,
  matrices: ReadonlyMap<string, IMatrix2D>,
): IPointRefSample {
  const part = findPart(document, ref.partId);
  const location = refLocation(part, ref);
  // Sur le tracé extérieur par défaut : samplePath y lève alors ANCHOR_NOT_FOUND.
  const path = findPathOfAnchor(part.contour, location.anchorId) ?? part.contour.outer;
  const sample = samplePath(path, location);
  const matrix = valueOf(matrices, part.id);
  return { part, path, location, sample, matrix, world: applyToPoint(matrix, sample.point) };
}
