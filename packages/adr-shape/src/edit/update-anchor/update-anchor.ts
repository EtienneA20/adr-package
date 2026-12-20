import { itemAt } from "../../assert";
import { anchorIndex, EAnchorKind, type IAnchor, type IPath } from "../../path";
import { type IVec2, vec2Length } from "../../vector";

/**
 * Copie d'une ancre sans origine d'arc.
 *
 * @param anchor - Ancre.
 * @returns L'ancre elle-même si elle n'a pas d'arc, sinon une copie sans `arc`.
 * @internal
 */
export function withoutArc(anchor: IAnchor): IAnchor {
  if (!anchor.arc) return anchor;
  const { id, position, handleIn, handleOut, kind, locked } = anchor;
  const plain = { id, position, handleIn, handleOut, kind };
  return locked === undefined ? plain : { ...plain, locked };
}

/**
 * Égalité exacte de deux vecteurs.
 *
 * @param a - Premier vecteur.
 * @param b - Second vecteur.
 * @returns `true` si les composantes sont identiques.
 */
function same(a: IVec2, b: IVec2): boolean {
  return a.x === b.x && a.y === b.y;
}

/**
 * Remplace l'ancre d'index `index` en appliquant la règle des origines d'arc (D-012) : un
 * segment dont une extrémité ou une poignée change perd son `arc`. Changer la position ou
 * `handleIn` touche le segment entrant (arc porté par l'ancre précédente) ; changer la
 * position ou `handleOut` touche le segment sortant (arc porté par l'ancre elle-même). Les
 * autres ancres sont partagées avec le tracé d'origine.
 *
 * @param path - Tracé.
 * @param index - Index de l'ancre remplacée.
 * @param next - Nouvelle ancre (son `arc` éventuel est gardé si son segment ne change pas).
 * @returns Le nouveau tracé.
 * @internal
 */
export function updateAnchor(path: IPath, index: number, next: IAnchor): IPath {
  const anchors = [...path.anchors];
  const previous = itemAt(anchors, index);
  const moved = !same(previous.position, next.position);
  const outChanged = moved || !same(previous.handleOut, next.handleOut);
  const inChanged = moved || !same(previous.handleIn, next.handleIn);
  anchors[index] = outChanged ? withoutArc(next) : next;
  const before = index > 0 || !path.closed ? index - 1 : anchors.length - 1;
  if (inChanged && before >= 0 && before !== index) {
    anchors[before] = withoutArc(itemAt(anchors, before));
  }
  return { ...path, anchors };
}

/**
 * Index d'une ancre et l'ancre elle-même.
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant de l'ancre.
 * @returns L'index et l'ancre.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.
 * @internal
 */
export function locateAnchor(path: IPath, anchorId: string): { index: number; anchor: IAnchor } {
  const index = anchorIndex(path, anchorId);
  return { index, anchor: itemAt(path.anchors, index) };
}

/**
 * Type d'un coin créé par une coupe : `SHARP` entre deux droites, `CORNER` si une courbe y
 * arrive.
 *
 * @param handleIn - Poignée entrante.
 * @param handleOut - Poignée sortante.
 * @returns Le type.
 * @internal
 */
export function cutKind(handleIn: IVec2, handleOut: IVec2): EAnchorKind {
  const isStraight = vec2Length(handleIn) === 0 && vec2Length(handleOut) === 0;
  return isStraight ? EAnchorKind.SHARP : EAnchorKind.CORNER;
}

/**
 * Type d'une ancre après modification de la longueur ou de l'existence d'une de ses
 * poignées : `SYMMETRIC` devient `SMOOTH` (directions gardées, longueurs différentes) et
 * `SHARP` devient `CORNER` (une poignée n'est plus nulle).
 *
 * @param kind - Type d'origine.
 * @returns Le type compatible avec les nouvelles poignées.
 * @internal
 */
export function relaxedKind(kind: EAnchorKind): EAnchorKind {
  if (kind === EAnchorKind.SYMMETRIC) return EAnchorKind.SMOOTH;
  if (kind === EAnchorKind.SHARP) return EAnchorKind.CORNER;
  return kind;
}
