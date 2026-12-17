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
 * Ajoute un morceau à la fin d'une suite d'ancres, en place : la première ancre du morceau est
 * soudée à la dernière de la suite.
 *
 * En place plutôt qu'en renvoyant une copie : les appelants ajoutent les morceaux un à un
 * (sommets d'une polyligne, entités chaînées), et recopier la suite à chaque ajout rendait la
 * construction quadratique (des millions de copies pour quelques milliers de sommets).
 *
 * @param anchors - Suite d'ancres non vide, complétée.
 * @param piece - Morceau non vide dont la première ancre coïncide avec la dernière de la suite.
 * @internal
 */
export function appendAnchors(anchors: IAnchor[], piece: readonly IAnchor[]): void {
  const last = anchors.length - 1;
  anchors[last] = joinAnchors(itemAt(anchors, last), itemAt(piece, 0));
  for (const anchor of piece.slice(1)) anchors.push(anchor);
}
