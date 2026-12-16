import { itemAt } from "../../assert";
import type { IAnchor } from "../../path";

/**
 * Soude la dernière ancre d'un morceau et la première du suivant, au même point : position et
 * poignée entrante de la première, poignée sortante et origine d'arc de la seconde (le segment
 * qui part de la soudure est celui du morceau suivant).
 *
 * @param end - Dernière ancre du morceau précédent.
 * @param start - Première ancre du morceau suivant.
 * @returns L'ancre soudée, qui garde l'identifiant et le type de `end`.
 * @internal
 */
export function joinAnchors(end: IAnchor, start: IAnchor): IAnchor {
  return {
    id: end.id,
    position: end.position,
    handleIn: end.handleIn,
    handleOut: start.handleOut,
    kind: end.kind,
    ...(start.arc === undefined ? {} : { arc: start.arc }),
  };
}

/**
 * Ajoute un morceau à la fin d'une suite d'ancres : la première ancre du morceau est soudée à
 * la dernière de la suite.
 *
 * @param anchors - Suite d'ancres, non vide.
 * @param piece - Morceau non vide dont la première ancre coïncide avec la dernière de la suite.
 * @returns La nouvelle suite.
 * @internal
 */
export function appendAnchors(anchors: readonly IAnchor[], piece: readonly IAnchor[]): IAnchor[] {
  const last = itemAt(anchors, anchors.length - 1);
  return [...anchors.slice(0, -1), joinAnchors(last, itemAt(piece, 0)), ...piece.slice(1)];
}
