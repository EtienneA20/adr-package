import { assertFinite, assertPositive, itemAt } from "../../assert";
import { EShapeCommandType, type ShapeCommand } from "../../command";
import type { IShapeDocument } from "../../document";
import { EAxis, transformContour, transformPath } from "../../edit";
import type { IContour, IPath } from "../../path";
import {
  IDENTITY_MATRIX,
  type IMatrix2D,
  invertMatrix,
  mirrorMatrix,
  multiplyMatrices,
  rotationMatrix,
  scalingMatrix,
} from "../../transform";
import { type IVec2, vec2 } from "../../vector";
import { batchOf } from "../batch-of";
import { editableParts, type IEditablePart } from "../editable-parts";
import { freeEquivalent } from "../free-equivalent";
import { selectionBoxes, unionBounds } from "../selection-boxes";
import type { Selection } from "../selection-model";

/**
 * Transformation de `transformSelectionCommand` : miroir, puis échelle, puis rotation.
 *
 * @example
 * ```ts
 * const quarterTurn: ISelectionTransform = { rotation: Math.PI / 2 };
 * const flip: ISelectionTransform = { mirror: EAxis.X }; // gauche ↔ droite
 * ```
 * @since 0.2.0
 */
export interface ISelectionTransform {
  /** Rotation (radians, positive dans le sens trigonométrique). */
  readonly rotation?: number;
  /** Échelle uniforme, strictement positive : les dimensions des pièces changent. */
  readonly scale?: number;
  /** Axe inversé par le miroir : `X` échange gauche et droite, `Y` haut et bas. */
  readonly mirror?: EAxis;
  /** Point fixe (mm, défaut : centre de la boîte englobante de la sélection). */
  readonly center?: IVec2;
}

/**
 * Matrice d'une transformation, dans le repère du document.
 *
 * @param transform - Transformation.
 * @param center - Point fixe.
 * @returns La matrice.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'échelle ou la rotation est invalide.
 */
function matrixOf(
  { mirror, scale = 1, rotation = 0 }: ISelectionTransform,
  center: IVec2,
): IMatrix2D {
  assertPositive(scale, "scale");
  assertFinite(rotation, "rotation");
  const direction = mirror === EAxis.X ? vec2(0, 1) : vec2(1, 0);
  const flip = mirror ? mirrorMatrix({ point: center, direction }) : IDENTITY_MATRIX;
  return [rotationMatrix(rotation, center), scalingMatrix(scale, scale, center), flip].reduce(
    multiplyMatrices,
  );
}

/**
 * Commandes qui transforment une pièce libre : placement, et contour si l'échelle change.
 *
 * @param editable - Pièce et sa matrice.
 * @param matrix - Transformation.
 * @param scale - Échelle.
 * @returns Les commandes.
 */
function partCommands(
  { part, matrix: placement }: IEditablePart,
  matrix: IMatrix2D,
  scale: number,
): ShapeCommand[] {
  const partId = part.id;
  const placed: ShapeCommand = {
    type: EShapeCommandType.SET_PLACEMENT,
    partId,
    placement: freeEquivalent(multiplyMatrices(matrix, placement)),
  };
  if (scale === 1) return [placed];
  const contour = transformContour(part.contour, scalingMatrix(scale, scale));
  return [{ type: EShapeCommandType.SET_CONTOUR, partId, contour }, placed];
}

/**
 * Contour dont certaines ancres sont transformées. Un segment ne garde son origine d'arc que si
 * ses deux extrémités bougent ensemble.
 *
 * @param contour - Contour.
 * @param matrix - Transformation, dans le repère de la pièce.
 * @param selected - Ancres transformées.
 * @returns Le contour.
 */
function transformAnchors(
  contour: IContour,
  matrix: IMatrix2D,
  selected: ReadonlySet<string>,
): IContour {
  const apply = (path: IPath): IPath => {
    const moved = transformPath(path, matrix).anchors;
    const anchors = path.anchors.map((anchor, index) => {
      const isMoved = selected.has(anchor.id);
      const next = itemAt(path.anchors, (index + 1) % path.anchors.length);
      const result = isMoved ? itemAt(moved, index) : anchor;
      if (isMoved === selected.has(next.id)) return result;
      const { id, kind, position, handleIn, handleOut, locked } = result;
      return { id, kind, position, handleIn, handleOut, ...(locked && { locked }) };
    });
    return { ...path, anchors };
  };
  return { outer: apply(contour.outer), holes: contour.holes.map(apply) };
}

/**
 * Commande qui tourne, retourne ou met à l'échelle la sélection autour d'un point : les pièces
 * sélectionnées, ou les ancres sélectionnées s'il n'y a aucune pièce. Une rotation ou un miroir
 * ne change que le placement d'une pièce ; une échelle change son contour (pas son épaisseur).
 * Les pièces ancrées ou verrouillées et les ancres verrouillées sont laissées en place.
 *
 * @param document - Document.
 * @param selection - Sélection.
 * @param transform - Transformation.
 * @returns La commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne change.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'échelle n'est pas strictement positive ou si
 * la rotation n'est pas finie ; voir aussi `resolvePlacements`.
 * @example
 * ```ts
 * const command = transformSelectionCommand(document, selection, { rotation: Math.PI / 2 });
 * if (command) state = execute(state, command);
 * ```
 * @since 0.2.0
 */
export function transformSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  transform: ISelectionTransform,
): ShapeCommand | undefined {
  const boxes = selectionBoxes(document, selection);
  if (boxes.length === 0) return undefined;
  const all = unionBounds(boxes.map(({ bounds }) => bounds));
  const middle = vec2((all.minX + all.maxX) / 2, (all.minY + all.maxY) / 2);
  const matrix = matrixOf(transform, transform.center ?? middle);
  const movable = boxes.flatMap((box) => (box.movable ? [box.item] : []));
  const commands = editableParts(document).flatMap((editable): ShapeCommand[] => {
    const { part, matrix: placement } = editable;
    const items = movable.filter(({ partId }) => partId === part.id);
    if (items.length === 0) return [];
    const anchors = items.flatMap((item) => ("anchorId" in item ? [item.anchorId] : []));
    if (anchors.length === 0) return partCommands(editable, matrix, transform.scale ?? 1);
    const local = [invertMatrix(placement), matrix, placement].reduce(multiplyMatrices);
    const contour = transformAnchors(part.contour, local, new Set(anchors));
    return [{ type: EShapeCommandType.SET_CONTOUR, partId: part.id, contour }];
  });
  return batchOf(commands);
}
