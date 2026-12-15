import { numberAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Table d'arêtes orientées a → b, chacune associée à un entier. Rangée par sommet d'origine :
 * pour chaque sommet, une petite liste de paires (extrémité, valeur), parcourue linéairement
 * (six arêtes en moyenne dans une triangulation). Une clé unique `a · n + b` dépasserait les
 * petits entiers de V8 et ferait allouer un nombre à chaque accès : cette table n'alloue que
 * lorsqu'une liste grandit.
 *
 * @internal
 */
export class EdgeTable {
  /** Paires (extrémité, valeur) de chaque sommet d'origine. */
  private readonly lists: number[][] = [];

  /**
   * Position de l'arête a → b dans la liste de `a`.
   *
   * @param list - Liste de `a`.
   * @param b - Extrémité.
   * @returns L'index de l'extrémité dans la liste, ou −1.
   */
  private static indexIn(list: readonly number[], b: number): number {
    for (let index = 0; index < list.length; index += 2) {
      if (list[index] === b) return index;
    }
    return -1;
  }

  /**
   * Valeur de l'arête a → b.
   *
   * @param a - Origine.
   * @param b - Extrémité.
   * @returns La valeur, ou `undefined`.
   */
  get(a: number, b: number): number | undefined {
    const list = this.lists[a];
    if (list === undefined) return undefined;
    const index = EdgeTable.indexIn(list, b);
    return index < 0 ? undefined : list[index + 1];
  }

  /**
   * Valeur de l'arête a → b, qui doit être présente.
   *
   * @param a - Origine.
   * @param b - Extrémité.
   * @returns La valeur.
   * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'arête est absente.
   */
  require(a: number, b: number): number {
    const value = this.get(a, b);
    if (value === undefined) {
      throw new ShapeError(
        EShapeErrorCode.INVALID_ARGUMENT,
        `Arête ${String(a)} → ${String(b)} absente de la triangulation.`,
        { a, b },
      );
    }
    return value;
  }

  /**
   * Vrai si l'arête a → b est présente.
   *
   * @param a - Origine.
   * @param b - Extrémité.
   * @returns `true` si elle l'est.
   */
  has(a: number, b: number): boolean {
    return this.get(a, b) !== undefined;
  }

  /**
   * Associe une valeur à l'arête a → b.
   *
   * @param a - Origine.
   * @param b - Extrémité.
   * @param value - Valeur.
   */
  set(a: number, b: number, value: number): void {
    const list = (this.lists[a] ??= []);
    const index = EdgeTable.indexIn(list, b);
    if (index < 0) list.push(b, value);
    else list[index + 1] = value;
  }

  /**
   * Retire l'arête a → b.
   *
   * @param a - Origine.
   * @param b - Extrémité.
   * @returns `true` si elle était présente.
   */
  delete(a: number, b: number): boolean {
    const list = this.lists[a];
    if (list === undefined) return false;
    const index = EdgeTable.indexIn(list, b);
    if (index < 0) return false;
    // Retrait par échange avec la dernière paire : l'ordre des listes est indifférent.
    list[index] = numberAt(list, list.length - 2);
    list[index + 1] = numberAt(list, list.length - 1);
    list.length -= 2;
    return true;
  }

  /**
   * Extrémités des arêtes qui partent d'un sommet.
   *
   * @param a - Origine.
   * @returns Les extrémités.
   */
  targets(a: number): number[] {
    const list = this.lists[a] ?? [];
    const targets: number[] = [];
    for (let index = 0; index < list.length; index += 2) targets.push(numberAt(list, index));
    return targets;
  }

  /**
   * Parcourt les arêtes.
   *
   * @param callback - Appelée pour chaque arête a → b et sa valeur.
   */
  forEach(callback: (a: number, b: number, value: number) => void): void {
    this.lists.forEach((list, a) => {
      for (let index = 0; index < list.length; index += 2) {
        callback(a, numberAt(list, index), numberAt(list, index + 1));
      }
    });
  }
}
