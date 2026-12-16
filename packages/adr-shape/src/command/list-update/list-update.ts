import type { ShapeError } from "../../errors";
import { assertIndex } from "../part-update";

/** Élément d'une liste du document repéré par son identifiant (cote, calque, matériau). */
interface IIdentified {
  readonly id: string;
}

/**
 * Ajoute un élément à une liste, ou remplace à sa place celui de même identifiant.
 *
 * @typeParam T - Type des éléments.
 * @param items - Liste.
 * @param item - Élément.
 * @param index - Position d'un nouvel élément (défaut : à la fin).
 * @returns La nouvelle liste et l'élément remplacé, s'il y en avait un.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si `index` n'est pas un entier de 0 à la
 * longueur de la liste.
 * @internal
 */
export function upsertById<T extends IIdentified>(
  items: readonly T[],
  item: T,
  index = items.length,
): { readonly items: readonly T[]; readonly previous?: T } {
  const position = items.findIndex((candidate) => candidate.id === item.id);
  const previous = items[position];
  if (previous)
    return {
      items: items.map((candidate) => (candidate === previous ? item : candidate)),
      previous,
    };
  assertIndex(index, items.length);
  return { items: [...items.slice(0, index), item, ...items.slice(index)] };
}

/**
 * Retire l'élément d'un identifiant donné.
 *
 * @typeParam T - Type des éléments.
 * @param items - Liste.
 * @param id - Identifiant.
 * @param notFound - Erreur levée si l'élément est absent.
 * @returns La nouvelle liste, l'élément retiré et sa position.
 * @throws {@link ShapeError} `notFound` si aucun élément ne porte cet identifiant.
 * @internal
 */
export function removeById<T extends IIdentified>(
  items: readonly T[],
  id: string,
  notFound: () => ShapeError,
): { readonly items: readonly T[]; readonly removed: T; readonly index: number } {
  const index = items.findIndex((candidate) => candidate.id === id);
  const removed = items[index];
  if (!removed) throw notFound();
  return { items: items.filter((candidate) => candidate !== removed), removed, index };
}
