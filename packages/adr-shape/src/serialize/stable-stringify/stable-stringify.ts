import { EShapeErrorCode, ShapeError } from "../../errors";
import type { ISerializeOptions } from "../serialize-options";

/** Décimales par défaut : le nanomètre pour des longueurs en mm. */
const DEFAULT_DECIMALS = 6;

/** Indentation par défaut. */
const DEFAULT_INDENT = 2;

/**
 * Niveaux d'imbrication acceptés : bien plus que n'en a un document, et assez peu pour qu'une
 * métadonnée hostile donne une erreur lisible au lieu d'épuiser la pile (`RangeError`).
 */
const MAX_DEPTH = 200;

/** État de l'écriture : réglages et chemin courant (pour les messages d'erreur). */
interface IWriter {
  readonly decimals: number;
  readonly indent: number;
  /** Objets et tableaux en cours d'écriture, pour détecter les références circulaires. */
  readonly ancestors: Set<object>;
}

/**
 * Erreur d'une valeur qui n'est pas du JSON.
 *
 * @param path - Chemin de la valeur (`metadata.couleur`).
 * @param reason - Raison.
 * @returns L'erreur.
 */
function notJson(path: string, reason: string): ShapeError {
  return new ShapeError(
    EShapeErrorCode.INVALID_ARGUMENT,
    `La valeur « ${path || "(racine)"} » n'est pas sérialisable en JSON : ${reason}.`,
    { path },
  );
}

/**
 * Écrit un nombre arrondi. `toFixed` fixe l'arrondi indépendamment de la plate-forme ; `+ 0`
 * ramène −0 à 0 pour que deux documents égaux donnent la même chaîne.
 *
 * @param value - Nombre.
 * @param writer - Réglages.
 * @param path - Chemin de la valeur.
 * @returns Le texte.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur n'est pas du JSON.
 */
function writeNumber(value: number, writer: IWriter, path: string): string {
  if (!Number.isFinite(value)) throw notJson(path, "nombre non fini");
  return String(Number(value.toFixed(writer.decimals)) + 0);
}

/**
 * Écrit un tableau ou un objet sur plusieurs lignes (ou une seule si `indent` vaut 0).
 *
 * @param items - Éléments déjà écrits.
 * @param brackets - Délimiteurs.
 * @param writer - Réglages.
 * @param depth - Profondeur du conteneur.
 * @returns Le texte.
 */
function writeContainer(
  items: readonly string[],
  brackets: readonly [string, string],
  writer: IWriter,
  depth: number,
): string {
  if (items.length === 0) return brackets.join("");
  if (writer.indent === 0) return `${brackets[0]}${items.join(",")}${brackets[1]}`;
  const inner = " ".repeat(writer.indent * (depth + 1));
  const outer = " ".repeat(writer.indent * depth);
  return `${brackets[0]}\n${inner}${items.join(`,\n${inner}`)}\n${outer}${brackets[1]}`;
}

/**
 * Écrit un tableau ou un objet simple, clés triées, en refusant les références circulaires.
 *
 * @param value - Tableau ou objet.
 * @param writer - Réglages.
 * @param path - Chemin de la valeur.
 * @param depth - Profondeur.
 * @returns Le texte.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur n'est pas du JSON.
 */
function writeComposite(value: object, writer: IWriter, path: string, depth: number): string {
  if (writer.ancestors.has(value)) throw notJson(path, "référence circulaire");
  writer.ancestors.add(value);
  let text: string;
  if (Array.isArray(value)) {
    const items = value.map((item: unknown, index) =>
      writeValue(item, writer, `${path}[${String(index)}]`, depth + 1),
    );
    text = writeContainer(items, ["[", "]"], writer, depth);
  } else {
    const prototype: unknown = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null)
      throw notJson(path, "objet non simple");
    const separator = writer.indent === 0 ? ":" : ": ";
    const items = Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, item]) => {
        const child = writeValue(item, writer, path ? `${path}.${key}` : key, depth + 1);
        return `${JSON.stringify(key)}${separator}${child}`;
      });
    text = writeContainer(items, ["{", "}"], writer, depth);
  }
  writer.ancestors.delete(value);
  return text;
}

/**
 * Écrit une valeur JSON.
 *
 * @param value - Valeur.
 * @param writer - Réglages.
 * @param path - Chemin de la valeur.
 * @param depth - Profondeur.
 * @returns Le texte.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur n'est pas du JSON.
 */
function writeValue(value: unknown, writer: IWriter, path: string, depth: number): string {
  switch (typeof value) {
    case "number":
      return writeNumber(value, writer, path);
    case "string":
    case "boolean":
      return JSON.stringify(value);
    case "object":
      if (value === null) return "null";
      if (depth > MAX_DEPTH) {
        throw notJson(
          `${path.slice(0, 40)}…`,
          `plus de ${String(MAX_DEPTH)} niveaux d'imbrication`,
        );
      }
      return writeComposite(value, writer, path, depth);
    default:
      throw notJson(path, `type « ${typeof value} »`);
  }
}

/**
 * Vérifie qu'un réglage est un entier de l'intervalle permis.
 *
 * @param value - Valeur.
 * @param max - Maximum.
 * @param name - Nom de l'option.
 * @returns La valeur.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors de l'intervalle.
 */
function checkedInteger(value: number, max: number, name: string): number {
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `L'option « ${name} » doit être un entier de 0 à ${String(max)}.`,
      { [name]: value },
    );
  }
  return value;
}

/**
 * Sérialise une valeur JSON de façon déterministe : clés des objets triées (ordre des unités
 * de code), nombres arrondis à `decimals` décimales (−0 écrit 0), propriétés `undefined`
 * omises. Deux valeurs égales donnent la même chaîne, quel que soit l'ordre de création de
 * leurs clés : diffs lisibles et comparaison par égalité de chaînes.
 *
 * @param value - Valeur : objets simples, tableaux, chaînes, nombres finis, booléens, `null`.
 * @param options - Décimales et indentation.
 * @returns Le texte JSON.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur contient une fonction, un symbole,
 * un `bigint`, `undefined` dans un tableau, un nombre non fini, un objet non simple (`Date`,
 * `Map`, instance de classe) ou une référence circulaire, ou si une option est hors limites.
 * @example
 * ```ts
 * stableStringify({ b: 1, a: 0.1 + 0.2 }, { indent: 0 }); // '{"a":0.3,"b":1}'
 * ```
 * @since 0.1.0
 */
export function stableStringify(value: unknown, options: ISerializeOptions = {}): string {
  const writer: IWriter = {
    decimals: checkedInteger(options.decimals ?? DEFAULT_DECIMALS, 15, "decimals"),
    indent: checkedInteger(options.indent ?? DEFAULT_INDENT, 10, "indent"),
    ancestors: new Set(),
  };
  return writeValue(value, writer, "", 0);
}
