import { createContour } from "../../create";
import { createDocument, findPart, type IPart, type IShapeDocument } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPartAppearance } from "../../material";
import { findPathOfAnchor, type IContour, type IPath } from "../../path";
import type { PartVolume } from "../../volume";

/**
 * Document de mêmes réglages avec d'autres pièces, revalidé par `createDocument` : chaque
 * commande qui touche aux pièces garde ainsi le document cohérent (identifiants uniques,
 * ancrages résolubles).
 *
 * @param document - Document d'origine.
 * @param parts - Nouvelles pièces.
 * @returns Le nouveau document.
 * @throws {@link ShapeError} Voir `createDocument`.
 * @internal
 */
export function withParts(document: IShapeDocument, parts: readonly IPart[]): IShapeDocument {
  return createDocument({ ...document, parts });
}

/**
 * Remplace une pièce par sa version modifiée.
 *
 * @param document - Document.
 * @param partId - Identifiant de la pièce.
 * @param update - Modification de la pièce.
 * @returns Le nouveau document et la pièce d'origine.
 * @throws {@link ShapeError} `PART_NOT_FOUND`, ou l'erreur levée par `update` ou par
 * `createDocument`.
 * @internal
 */
export function updatePart(
  document: IShapeDocument,
  partId: string,
  update: (part: IPart) => IPart,
): { readonly document: IShapeDocument; readonly previous: IPart } {
  const previous = findPart(document, partId);
  const next = update(previous);
  const parts = document.parts.map((part) => (part === previous ? next : part));
  return { document: withParts(document, parts), previous };
}

/**
 * Remplace, dans un contour, le tracé qui porte une ancre.
 *
 * @param contour - Contour.
 * @param anchorId - Identifiant d'une ancre du tracé.
 * @param update - Modification du tracé.
 * @returns Le nouveau contour (identifiants d'ancres vérifiés par `createContour`).
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si aucun tracé ne porte l'ancre ; voir aussi
 * `createContour`.
 * @internal
 */
export function updateAnchorPath(
  contour: IContour,
  anchorId: string,
  update: (path: IPath) => IPath,
): IContour {
  const path = findPathOfAnchor(contour, anchorId);
  if (!path) {
    throw new ShapeError(
      EShapeErrorCode.ANCHOR_NOT_FOUND,
      `Aucune ancre ne porte l'identifiant « ${anchorId} ».`,
      { anchorId },
    );
  }
  const replace = (candidate: IPath): IPath => (candidate === path ? update(candidate) : candidate);
  return createContour(replace(contour.outer), contour.holes.map(replace));
}

/**
 * Vérifie qu'un index est un entier de l'intervalle permis.
 *
 * @param index - Index.
 * @param max - Maximum inclus.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors de [0, max].
 * @internal
 */
export function assertIndex(index: number, max: number): void {
  if (!Number.isInteger(index) || index < 0 || index > max) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `L'index ${String(index)} doit être un entier de 0 à ${String(max)}.`,
      { index },
    );
  }
}

/**
 * Champs obligatoires d'une pièce, sans ses champs facultatifs (volume, apparence).
 *
 * @param part - Pièce.
 * @returns La pièce réduite.
 */
function requiredFields(part: IPart): IPart {
  const { id, name, contour, namedPoints, edgeRanges, placement, locked, metadata } = part;
  return { id, name, contour, namedPoints, edgeRanges, placement, locked, metadata };
}

/**
 * Pièce avec un autre volume, apparence conservée. Sans volume, le champ disparaît (et non
 * `volume: undefined`) : retirer le volume d'une pièce qui n'en avait pas rend un document
 * identique à l'original.
 *
 * @param part - Pièce.
 * @param volume - Nouveau volume, ou `undefined` pour le retirer.
 * @returns La nouvelle pièce.
 * @internal
 */
export function withVolume(part: IPart, volume: PartVolume | undefined): IPart {
  return {
    ...requiredFields(part),
    ...(volume === undefined ? {} : { volume }),
    ...(part.appearance === undefined ? {} : { appearance: part.appearance }),
  };
}

/**
 * Pièce avec une autre apparence, volume conservé ; sans apparence, le champ disparaît.
 *
 * @param part - Pièce.
 * @param appearance - Nouvelle apparence, ou `undefined` pour la retirer.
 * @returns La nouvelle pièce.
 * @internal
 */
export function withAppearance(part: IPart, appearance: IPartAppearance | undefined): IPart {
  return {
    ...requiredFields(part),
    ...(part.volume === undefined ? {} : { volume: part.volume }),
    ...(appearance === undefined ? {} : { appearance }),
  };
}
