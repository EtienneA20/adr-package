import { defined, itemAt } from "../../assert";
import { createContour } from "../../create";
import type { IPart, IShapeDocument } from "../../document";
import {
  chamferCorner,
  filletCorner,
  insertAnchor,
  moveAnchor,
  removeAnchor,
  setAnchorKind,
  setHandle,
  type IEditResult,
} from "../../edit";
import {
  anchorIndex,
  type IAnchor,
  type IContour,
  type IPath,
  type IPathLocation,
} from "../../path";
import type { CommandHandlers } from "../command-handler";
import type { ICommandResult } from "../command-result";
import { EShapeCommandType } from "../command-type";
import { remapDimensions, type Remap } from "../dimension-remap";
import { updateAnchorPath, updatePart } from "../part-update";
import type { ShapeCommand } from "../shape-command";

/**
 * Modifie le tracé qui porte une ancre ; l'inverse rétablit le contour précédent (exact, même
 * quand l'opération a retiré une origine d'arc).
 *
 * @param document - Document.
 * @param partId - Identifiant de la pièce.
 * @param anchorId - Ancre qui désigne le tracé.
 * @param update - Modification du tracé.
 * @returns Le résultat de la commande.
 * @throws {@link ShapeError} `PART_NOT_FOUND`, `ANCHOR_NOT_FOUND`, ou l'erreur de `update`.
 */
function pathCommand(
  document: IShapeDocument,
  partId: string,
  anchorId: string,
  update: (path: IPath) => IPath,
): ICommandResult {
  const { document: next, previous } = updatePart(document, partId, (part) => ({
    ...part,
    contour: updateAnchorPath(part.contour, anchorId, update),
  }));
  return {
    document: next,
    inverse: { type: EShapeCommandType.SET_CONTOUR, partId, contour: previous.contour },
  };
}

/**
 * Copie d'une ancre avec ou sans verrou : un déverrouillage retire le champ plutôt que de
 * l'écrire à `false`, pour qu'un document reste identique (et sa sérialisation aussi) après
 * verrouillage puis déverrouillage.
 *
 * @param anchor - Ancre.
 * @param locked - Nouvel état du verrou.
 * @returns La copie.
 */
function lockedAnchor(anchor: IAnchor, locked: boolean): IAnchor {
  const { id, position, handleIn, handleOut, kind, arc } = anchor;
  const plain = arc
    ? { id, position, handleIn, handleOut, kind, arc }
    : { id, position, handleIn, handleOut, kind };
  return locked ? { ...plain, locked } : plain;
}

/**
 * Identifiants tirés de celui d'un coin (« a2-1 », « a2-2 »…), libres dans le contour : une même
 * commande rejouée crée les mêmes ancres.
 *
 * @param contour - Contour.
 * @param anchorId - Ancre du coin.
 * @returns Le générateur.
 */
function derivedIds(contour: IContour, anchorId: string): () => string {
  const taken = new Set(
    [contour.outer, ...contour.holes].flatMap(({ anchors }) => anchors.map(({ id }) => id)),
  );
  /**
   * Premier identifiant libre.
   *
   * @param rank - Premier rang essayé.
   * @returns L'identifiant.
   */
  const next = (rank = 1): string => {
    const id = `${anchorId}-${String(rank)}`;
    return taken.has(id) ? next(rank + 1) : id;
  };
  const take = (): string => {
    const id = next();
    taken.add(id);
    return id;
  };
  return take;
}

/**
 * Reporte les repères d'une pièce après un changement de topologie. Un contour n'a que des
 * tracés fermés, dont l'insertion ou la suppression d'une ancre ne fait disparaître aucune
 * position : le report est toujours défini.
 *
 * @param part - Pièce, contour déjà modifié.
 * @param remap - Report des positions.
 * @returns La pièce aux repères reportés.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si une position n'a pas de report.
 */
function remapMarks(part: IPart, remap: Remap): IPart {
  const move = (location: IPathLocation): IPathLocation =>
    defined(remap(location), "report d'une position");
  return {
    ...part,
    namedPoints: part.namedPoints.map((point) => ({ ...point, location: move(point.location) })),
    edgeRanges: part.edgeRanges.map((range) => ({
      ...range,
      start: move(range.start),
      end: move(range.end),
    })),
  };
}

/**
 * Change la topologie du tracé qui porte une ancre (insertion, suppression) et reporte les
 * repères et les cotes de la pièce ; l'inverse est un instantané de la pièce, suivi des cotes
 * d'avant si certaines ont bougé.
 *
 * @param document - Document.
 * @param partId - Identifiant de la pièce.
 * @param anchorId - Ancre qui désigne le tracé.
 * @param edit - Opération d'édition.
 * @returns Le résultat de la commande.
 * @throws {@link ShapeError} `PART_NOT_FOUND`, `ANCHOR_NOT_FOUND`, ou l'erreur de `edit`.
 */
function topologyCommand(
  document: IShapeDocument,
  partId: string,
  anchorId: string,
  edit: (path: IPath, contour: IContour) => IEditResult,
): ICommandResult {
  const remaps: Remap[] = [];
  const { document: next, previous } = updatePart(document, partId, (part) => {
    const contour = updateAnchorPath(part.contour, anchorId, (path) => {
      const result = edit(path, part.contour);
      remaps.push(result.remapLocation);
      return result.path;
    });
    return remapMarks({ ...part, contour }, itemAt(remaps, 0));
  });
  const { dimensions, changed } = remapDimensions(next.dimensions, partId, itemAt(remaps, 0));
  const restorePart: ShapeCommand = { type: EShapeCommandType.RESTORE_PART, part: previous };
  if (changed.length === 0) return { document: next, inverse: restorePart };
  const restoreDimensions = changed.map((dimension): ShapeCommand => ({
    type: EShapeCommandType.SET_DIMENSION,
    dimension,
  }));
  return {
    document: { ...next, dimensions },
    inverse: { type: EShapeCommandType.BATCH, commands: [restorePart, ...restoreDimensions] },
  };
}

/**
 * Commandes qui modifient la géométrie d'une pièce.
 *
 * @internal
 */
export const geometryHandlers: Pick<
  CommandHandlers,
  | "set-contour"
  | "move-anchor"
  | "set-handle"
  | "set-anchor-kind"
  | "set-anchor-locked"
  | "insert-anchor"
  | "remove-anchor"
  | "fillet-corner"
  | "chamfer-corner"
> = {
  [EShapeCommandType.SET_CONTOUR]: (document, { partId, contour }) => {
    const checked = createContour(contour.outer, contour.holes);
    const { document: next, previous } = updatePart(document, partId, (part) => ({
      ...part,
      contour: checked,
    }));
    return {
      document: next,
      inverse: { type: EShapeCommandType.SET_CONTOUR, partId, contour: previous.contour },
    };
  },
  [EShapeCommandType.MOVE_ANCHOR]: (document, { partId, anchorId, position }) =>
    pathCommand(document, partId, anchorId, (path) => moveAnchor(path, anchorId, position)),
  [EShapeCommandType.SET_HANDLE]: (document, { partId, anchorId, side, handle }) =>
    pathCommand(document, partId, anchorId, (path) => setHandle(path, anchorId, side, handle)),
  [EShapeCommandType.SET_ANCHOR_KIND]: (document, { partId, anchorId, kind }) =>
    pathCommand(document, partId, anchorId, (path) => setAnchorKind(path, anchorId, kind)),
  [EShapeCommandType.SET_ANCHOR_LOCKED]: (document, { partId, anchorId, locked }) => {
    let previous = false;
    const { document: next } = updatePart(document, partId, (part) => ({
      ...part,
      contour: updateAnchorPath(part.contour, anchorId, (path) => {
        const index = anchorIndex(path, anchorId);
        const anchors = [...path.anchors];
        const anchor = itemAt(anchors, index);
        previous = anchor.locked === true;
        anchors[index] = lockedAnchor(anchor, locked);
        return { ...path, anchors };
      }),
    }));
    return {
      document: next,
      inverse: { type: EShapeCommandType.SET_ANCHOR_LOCKED, partId, anchorId, locked: previous },
    };
  },
  [EShapeCommandType.INSERT_ANCHOR]: (document, { partId, location, anchorId }) =>
    topologyCommand(document, partId, location.anchorId, (path) =>
      insertAnchor(path, location, { createId: () => anchorId }),
    ),
  /**
   * Retire une ancre et reporte les repères ; l'inverse restaure la pièce.
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   */
  [EShapeCommandType.REMOVE_ANCHOR]: (document, { partId, anchorId }) =>
    topologyCommand(document, partId, anchorId, (path) => removeAnchor(path, anchorId)),
  /**
   * Arrondit un coin et reporte les repères ; l'inverse restaure la pièce.
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   */
  [EShapeCommandType.FILLET_CORNER]: (document, { partId, anchorId, radius }) =>
    topologyCommand(document, partId, anchorId, (path, contour) =>
      filletCorner(path, anchorId, radius, { createId: derivedIds(contour, anchorId) }),
    ),
  /**
   * Coupe un coin par une droite et reporte les repères ; l'inverse restaure la pièce.
   *
   * @param document - Document.
   * @param command - Commande.
   * @returns Le résultat de la commande.
   */
  [EShapeCommandType.CHAMFER_CORNER]: (document, { partId, anchorId, distance }) =>
    topologyCommand(document, partId, anchorId, (path, contour) =>
      chamferCorner(path, anchorId, distance, { createId: derivedIds(contour, anchorId) }),
    ),
};
