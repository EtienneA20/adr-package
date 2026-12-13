import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPath } from "../path-model";

/**
 * Index des ancres par identifiant, calculé une fois par tracé : les tracés sont immuables,
 * l'index reste donc valable tant que l'objet existe (et disparaît avec lui).
 */
const INDEXES = new WeakMap<IPath, ReadonlyMap<string, number>>();

/**
 * Index des ancres d'un tracé, construit à la première demande.
 *
 * @param path - Tracé.
 * @returns La table identifiant → position dans `path.anchors`.
 */
function indexOf(path: IPath): ReadonlyMap<string, number> {
  let index = INDEXES.get(path);
  if (!index) {
    index = new Map(path.anchors.map((anchor, position) => [anchor.id, position]));
    INDEXES.set(path, index);
  }
  return index;
}

/**
 * Position d'une ancre dans un tracé, à partir de son identifiant (en temps constant après
 * le premier appel sur ce tracé).
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant de l'ancre.
 * @returns L'index de l'ancre dans `path.anchors`.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si aucune ancre ne porte cet identifiant.
 * @example
 * ```ts
 * const index = anchorIndex(path, "a3");
 * path.anchors[index]; // l'ancre « a3 »
 * ```
 * @since 0.1.0
 */
export function anchorIndex(path: IPath, anchorId: string): number {
  const position = findAnchorIndex(path, anchorId);
  if (position === undefined) {
    throw new ShapeError(
      EShapeErrorCode.ANCHOR_NOT_FOUND,
      `Aucune ancre ne porte l'identifiant « ${anchorId} ».`,
      { anchorId },
    );
  }
  return position;
}

/**
 * Position d'une ancre, sans erreur si elle est absente (usage interne à la catégorie).
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant de l'ancre.
 * @returns L'index de l'ancre, ou `undefined`.
 * @internal
 */
export function findAnchorIndex(path: IPath, anchorId: string): number | undefined {
  return indexOf(path).get(anchorId);
}
