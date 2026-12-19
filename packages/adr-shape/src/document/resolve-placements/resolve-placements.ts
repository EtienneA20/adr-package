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
 * Matrices déjà résolues, par liste de pièces : les documents sont immuables, et l'éditeur comme
 * les exports demandent les matrices pièce par pièce.
 */
const CACHE = new WeakMap<readonly IPart[], ReadonlyMap<string, IMatrix2D>>();

/**
 * Résout les placements d'une liste de pièces, sans récursion : la longueur d'une file de pièces
 * ancrées ne peut pas épuiser la pile.
 *
 * @param parts - Pièces, aux placements valides.
 * @returns Les matrices, par identifiant de pièce.
 */
function resolveParts(parts: readonly IPart[]): ReadonlyMap<string, IMatrix2D> {
  const byId = new Map(parts.map((part) => [part.id, part]));
  const resolved = new Map<string, IMatrix2D>();
  for (const start of parts) {
    const chain: IPart[] = [];
    for (let part = start; !resolved.has(part.id);) {
      chain.push(part);
      if (part.placement.kind !== EPlacementKind.ANCHORED) break;
      part = valueOf(byId, part.placement.targetPartId);
    }
    for (const part of chain.reverse())
      resolved.set(part.id, placementMatrix(part, byId, resolved));
  }
  return resolved;
}

/**
 * Matrice locale → document de chaque pièce. Une pièce ancrée est placée après sa cible
 * (tri topologique) : déplacer la cible déplace toutes les pièces qui en dépendent. Le résultat
 * est gardé en mémoire pour la même liste de pièces (`document.parts`).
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
  const cached = CACHE.get(document.parts);
  if (cached) return cached;
  assertPlacements(document.parts);
  const resolved = resolveParts(document.parts);
  CACHE.set(document.parts, resolved);
  return resolved;
}
