import { defined, itemAt } from "../../assert";
import {
  EShapeCommandType,
  type IMoveAnchorCommand,
  type ISetPlacementCommand,
} from "../../command";
import {
  type Dimension,
  EDimensionKind,
  EPlacementKind,
  type IPart,
  type IShapeDocument,
} from "../../document";
import { EAxis } from "../../edit";
import { anchorIndex, findPathOfAnchor } from "../../path";
import { applyToVector, type IMatrix2D, invertMatrix } from "../../transform";
import { EPSILON } from "../../units";
import {
  type IVec2,
  vec2,
  vec2Add,
  vec2Distance,
  vec2Normalize,
  vec2Scale,
  vec2Sub,
} from "../../vector";
import { notDrivable } from "../not-drivable";
import { pointRefSample } from "../point-ref-sample";

/**
 * Indique si l'ancre (présente, puisque la cote a été résolue) est verrouillée.
 *
 * @param part - Pièce de l'ancre.
 * @param anchorId - Identifiant de l'ancre.
 * @returns `true` si l'ancre est verrouillée.
 */
function anchorLocked(part: IPart, anchorId: string): boolean {
  const path = defined(findPathOfAnchor(part.contour, anchorId), "tracé de l'ancre");
  return itemAt(path.anchors, anchorIndex(path, anchorId)).locked === true;
}

/**
 * Position visée de `to` (document) pour que la distance vaille `value`, `from` restant fixe :
 * le long de l'axe de projection (l'autre coordonnée ne change pas) ou de la droite
 * `from` → `to`.
 *
 * @param from - Point fixe.
 * @param to - Point déplacé.
 * @param value - Valeur visée.
 * @param axis - Axe de projection, s'il y en a un.
 * @returns La position visée, ou `undefined` si la direction est indéfinie (points confondus).
 */
function movedTarget(from: IVec2, to: IVec2, value: number, axis?: EAxis): IVec2 | undefined {
  if (axis === EAxis.X) return vec2(from.x + (to.x < from.x ? -value : value), to.y);
  if (axis === EAxis.Y) return vec2(to.x, from.y + (to.y < from.y ? -value : value));
  if (vec2Distance(from, to) < EPSILON) return undefined;
  return vec2Add(from, vec2Scale(vec2Normalize(vec2Sub(to, from)), value));
}

/**
 * Commande d'une cote `MOVE` : déplace l'extrémité `to` d'une distance pour qu'elle vaille
 * `value`. Si `to` est sur une autre pièce que `from` et que cette pièce est libre, toute la
 * pièce est translatée (`SET_PLACEMENT`) ; sinon, si `to` est une ancre (`t = 0`), l'ancre est
 * déplacée (`MOVE_ANCHOR`). Pas de solveur (D-027) : une cote dont `from` dépend de l'ancre
 * déplacée n'atteint pas exactement la valeur.
 *
 * @param document - Document.
 * @param dimension - Cote pilotante.
 * @param value - Valeur visée (mm), strictement positive.
 * @param matrices - Matrices de placement.
 * @returns La commande.
 * @throws {@link ShapeError} `NOT_DRIVABLE` (cote autre qu'une distance, points confondus,
 * pièce verrouillée, `to` ni sur une pièce libre ni sur une ancre) ; voir aussi
 * `measureDimension`.
 * @internal
 */
export function moveDimension(
  document: IShapeDocument,
  dimension: Dimension,
  value: number,
  matrices: ReadonlyMap<string, IMatrix2D>,
): IMoveAnchorCommand | ISetPlacementCommand {
  if (dimension.kind !== EDimensionKind.DISTANCE) {
    throw notDrivable(dimension, "seule une distance déplace un point");
  }
  const from = pointRefSample(document, dimension.from, matrices);
  const to = pointRefSample(document, dimension.to, matrices);
  const target = movedTarget(from.world, to.world, value, dimension.axis);
  if (!target) throw notDrivable(dimension, "ses deux points sont confondus");
  if (to.part.locked) throw notDrivable(dimension, `la pièce « ${to.part.name} » est verrouillée`);
  const delta = vec2Sub(target, to.world);
  const { placement } = to.part;
  if (to.part.id !== from.part.id && placement.kind === EPlacementKind.FREE) {
    return {
      type: EShapeCommandType.SET_PLACEMENT,
      partId: to.part.id,
      placement: { ...placement, position: vec2Add(placement.position, delta) },
    };
  }
  if (to.location.t !== 0) throw notDrivable(dimension, "son point déplacé n'est pas une ancre");
  if (anchorLocked(to.part, to.location.anchorId)) {
    throw notDrivable(dimension, "son ancre déplacée est verrouillée");
  }
  return {
    type: EShapeCommandType.MOVE_ANCHOR,
    partId: to.part.id,
    anchorId: to.location.anchorId,
    position: vec2Add(to.sample.point, applyToVector(invertMatrix(to.matrix), delta)),
  };
}
