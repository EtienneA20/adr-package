import { valueOf } from "../../assert";
import {
  applyToPoint,
  IDENTITY_MATRIX,
  multiplyMatrices,
  rotationMatrix,
  scalingMatrix,
  translationMatrix,
  type IMatrix2D,
} from "../../transform";
import { vec2Sub } from "../../vector";
import { namedPointPosition } from "../named-point-position";
import type { IPart } from "../part";
import { assertPlacements } from "../placement-issues";
import { EPlacementKind } from "../placement-kind";
import type { IShapeDocument } from "../shape-document";

/**
 * Partie linéaire d'un placement : miroir (x → −x), puis rotation.
 *
 * @param rotation - Rotation (radians).
 * @param mirrored - Miroir.
 * @returns La matrice, sans translation.
 */
function orientationMatrix(rotation: number, mirrored: boolean): IMatrix2D {
  return multiplyMatrices(
    rotationMatrix(rotation),
    mirrored ? scalingMatrix(-1, 1) : IDENTITY_MATRIX,
  );
}

/**
 * Matrice d'une pièce, sa cible éventuelle étant déjà résolue. Pour un ancrage, l'orientation
 * est celle de la cible composée avec la rotation relative, puis la translation amène le point
 * de la pièce sur le point de la cible.
 *
 * @param part - Pièce.
 * @param byId - Pièces par identifiant.
 * @param resolved - Matrices déjà résolues.
 * @returns La matrice locale → document.
 */
function placementMatrix(
  part: IPart,
  byId: ReadonlyMap<string, IPart>,
  resolved: ReadonlyMap<string, IMatrix2D>,
): IMatrix2D {
  const { placement } = part;
  if (placement.kind === EPlacementKind.FREE) {
    const { position, rotation, mirrored } = placement;
    return multiplyMatrices(
      translationMatrix(position.x, position.y),
      orientationMatrix(rotation, mirrored),
    );
  }
  const targetMatrix = valueOf(resolved, placement.targetPartId);
  const target = valueOf(byId, placement.targetPartId);
  const anchor = applyToPoint(targetMatrix, namedPointPosition(target, placement.targetPoint));
  const linear = multiplyMatrices(
    { ...targetMatrix, e: 0, f: 0 },
    orientationMatrix(placement.rotation, placement.mirrored),
  );
  const offset = vec2Sub(anchor, applyToPoint(linear, namedPointPosition(part, placement.point)));
  return { ...linear, e: offset.x, f: offset.y };
}

/**
 * Matrice locale → document de chaque pièce. Une pièce ancrée est placée après sa cible
 * (tri topologique) : déplacer la cible déplace toutes les pièces qui en dépendent.
 *
 * @param document - Document.
 * @returns Les matrices, par identifiant de pièce.
 * @throws {@link ShapeError} `INVALID_PLACEMENT` (cible absente, cycle) ou
 * `NAMED_POINT_NOT_FOUND` : impossible pour un document issu de `createDocument` ou de
 * `parseShapeDocument` ; `ANCHOR_NOT_FOUND` si un point nommé d'ancrage désigne une ancre
 * absente du contour.
 * @example
 * ```ts
 * const matrices = resolvePlacements(document);
 * const world = transformContour(part.contour, matrices.get(part.id) ?? IDENTITY_MATRIX);
 * ```
 * @since 0.1.0
 */
export function resolvePlacements(document: IShapeDocument): ReadonlyMap<string, IMatrix2D> {
  assertPlacements(document.parts);
  const byId = new Map(document.parts.map((part) => [part.id, part]));
  const resolved = new Map<string, IMatrix2D>();
  const resolve = (part: IPart): void => {
    if (resolved.has(part.id)) return;
    if (part.placement.kind === EPlacementKind.ANCHORED) {
      resolve(valueOf(byId, part.placement.targetPartId));
    }
    resolved.set(part.id, placementMatrix(part, byId, resolved));
  };
  document.parts.forEach(resolve);
  return resolved;
}
