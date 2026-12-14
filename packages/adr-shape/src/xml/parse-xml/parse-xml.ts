import { EShapeErrorCode, ShapeError } from "../../errors";
import { decodeEntities } from "../decode-entities";
import type { IXmlElement } from "../xml-element";

/** Élément en cours de lecture (ses enfants arrivent au fil de l'eau). */
interface IOpenElement extends IXmlElement {
  readonly children: IXmlElement[];
}

/** Curseur de lecture. */
interface IScanner {
  readonly source: string;
  index: number;
  elements: number;
  readonly maxElements: number;
}

/** Nom XML (permissif : tout sauf espace et ponctuation de balise). */
const NAME = /[^\s/>=<"'!?]+/y;

/**
 * Lève l'erreur de lecture, avec la position.
 *
 * @param scanner - Curseur.
 * @param message - Cause.
 * @throws {@link ShapeError} `INVALID_SVG`, toujours.
 */
function fail(scanner: IScanner, message: string): never {
  throw new ShapeError(
    EShapeErrorCode.INVALID_SVG,
    `XML illisible (position ${String(scanner.index)}) : ${message}.`,
    { offset: scanner.index },
  );
}

/**
 * Avance jusqu'après un marqueur de fin.
 *
 * @param scanner - Curseur.
 * @param end - Marqueur (`-->`, `?>`, `]]>`).
 * @throws {@link ShapeError} `INVALID_SVG` si le marqueur manque.
 */
function skipPast(scanner: IScanner, end: string): void {
  const found = scanner.source.indexOf(end, scanner.index);
  if (found === -1) fail(scanner, `« ${end} » attendu`);
  scanner.index = found + end.length;
}

/**
 * Saute une déclaration `<!DOCTYPE …>`, sous-ensemble interne compris, sans l'interpréter :
 * ses entités ne seront pas reconnues.
 *
 * @param scanner - Curseur, sur `<!DOCTYPE`.
 * @throws {@link ShapeError} `INVALID_SVG` si la déclaration n'est pas terminée.
 */
function skipDoctype(scanner: IScanner): void {
  const { source } = scanner;
  let depth = 0;
  let quote = "";
  for (let index = scanner.index; index < source.length; index += 1) {
    const char = source.charAt(index);
    if (quote) quote = char === quote ? "" : quote;
    else if (char === '"' || char === "'") quote = char;
    else if (char === "[") depth += 1;
    else if (char === "]") depth -= 1;
    else if (char === ">" && depth <= 0) {
      scanner.index = index + 1;
      return;
    }
  }
  fail(scanner, "déclaration DOCTYPE non terminée");
}

/**
 * Saute une construction qui ne produit pas d'élément (commentaire, instruction de
 * traitement, section CDATA, DOCTYPE).
 *
 * @param scanner - Curseur.
 * @returns `true` si une construction a été sautée.
 * @throws {@link ShapeError} `INVALID_SVG` si elle n'est pas terminée.
 */
function skipMarkup(scanner: IScanner): boolean {
  const { source, index } = scanner;
  if (source.startsWith("<!--", index)) skipPast(scanner, "-->");
  else if (source.startsWith("<?", index)) skipPast(scanner, "?>");
  else if (source.startsWith("<![CDATA[", index)) skipPast(scanner, "]]>");
  else if (source.startsWith("<!DOCTYPE", index)) skipDoctype(scanner);
  else return false;
  return true;
}

/**
 * Avance jusqu'à la prochaine balise d'élément (ouvrante ou fermante), en sautant le texte
 * et les autres constructions.
 *
 * @param scanner - Curseur.
 * @returns `true` si une balise suit, `false` en fin de source.
 * @throws {@link ShapeError} `INVALID_SVG` pour une construction non terminée.
 */
function nextTag(scanner: IScanner): boolean {
  for (;;) {
    const found = scanner.source.indexOf("<", scanner.index);
    if (found === -1) {
      scanner.index = scanner.source.length;
      return false;
    }
    scanner.index = found;
    if (!skipMarkup(scanner)) return true;
  }
}

/**
 * Saute les espaces.
 *
 * @param scanner - Curseur.
 */
function skipSpaces(scanner: IScanner): void {
  while (/\s/.test(scanner.source.charAt(scanner.index))) scanner.index += 1;
}

/**
 * Lit un nom.
 *
 * @param scanner - Curseur.
 * @param what - Nature du nom, pour le message.
 * @returns Le nom.
 * @throws {@link ShapeError} `INVALID_SVG` si aucun nom ne commence ici.
 */
function readName(scanner: IScanner, what: string): string {
  NAME.lastIndex = scanner.index;
  const match = NAME.exec(scanner.source);
  if (!match) fail(scanner, `${what} attendu`);
  scanner.index = NAME.lastIndex;
  return match[0];
}

/**
 * Lit la valeur entre guillemets d'un attribut.
 *
 * @param scanner - Curseur, sur le guillemet ouvrant.
 * @returns La valeur décodée.
 * @throws {@link ShapeError} `INVALID_SVG` pour une valeur sans guillemets, non terminée ou
 * qui contient `<`.
 */
function readValue(scanner: IScanner): string {
  const quote = scanner.source.charAt(scanner.index);
  if (quote !== '"' && quote !== "'") fail(scanner, "valeur d'attribut entre guillemets attendue");
  const end = scanner.source.indexOf(quote, scanner.index + 1);
  if (end === -1) fail(scanner, "valeur d'attribut non terminée");
  const raw = scanner.source.slice(scanner.index + 1, end);
  if (raw.includes("<")) fail(scanner, "« < » interdit dans une valeur d'attribut");
  scanner.index = end + 1;
  return decodeEntities(raw);
}

/**
 * Lit les attributs d'une balise ouvrante, jusqu'à `>` ou `/>`.
 *
 * @param scanner - Curseur, après le nom de l'élément.
 * @param attributes - Table remplie.
 * @returns `true` si la balise est auto-fermante.
 * @throws {@link ShapeError} `INVALID_SVG` pour un attribut mal formé ou répété.
 */
function readAttributes(scanner: IScanner, attributes: Map<string, string>): boolean {
  for (;;) {
    skipSpaces(scanner);
    const { source, index } = scanner;
    if (source.startsWith("/>", index) || source.startsWith(">", index)) {
      scanner.index += source.startsWith("/>", index) ? 2 : 1;
      return source.charAt(index) === "/";
    }
    if (!/\s/.test(source.charAt(index - 1))) fail(scanner, "espace attendu");
    const name = readName(scanner, "nom d'attribut");
    skipSpaces(scanner);
    if (source.charAt(scanner.index) !== "=") fail(scanner, "« = » attendu");
    scanner.index += 1;
    skipSpaces(scanner);
    if (attributes.has(name)) fail(scanner, `attribut « ${name} » répété`);
    attributes.set(name, readValue(scanner));
  }
}

/**
 * Lit une balise ouvrante.
 *
 * @param scanner - Curseur, sur `<`.
 * @returns L'élément et s'il est auto-fermant.
 * @throws {@link ShapeError} `INVALID_SVG` pour une balise mal formée ou si la limite
 * d'éléments est dépassée.
 */
function readStartTag(scanner: IScanner): {
  readonly element: IOpenElement;
  readonly selfClosing: boolean;
} {
  scanner.index += 1;
  const name = readName(scanner, "nom d'élément");
  scanner.elements += 1;
  if (scanner.elements > scanner.maxElements) {
    fail(scanner, `plus de ${String(scanner.maxElements)} éléments`);
  }
  const attributes = new Map<string, string>();
  const selfClosing = readAttributes(scanner, attributes);
  return { element: { name, attributes, children: [] }, selfClosing };
}

/**
 * Lit une balise fermante et vérifie qu'elle ferme l'élément ouvert.
 *
 * @param scanner - Curseur, sur `</`.
 * @param expected - Nom de l'élément ouvert.
 * @throws {@link ShapeError} `INVALID_SVG` si la balise ne correspond pas.
 */
function readEndTag(scanner: IScanner, expected: string): void {
  scanner.index += 2;
  const name = readName(scanner, "nom d'élément");
  if (name !== expected) fail(scanner, `« </${expected}> » attendu, « </${name}> » trouvé`);
  skipSpaces(scanner);
  if (scanner.source.charAt(scanner.index) !== ">") fail(scanner, "« > » attendu");
  scanner.index += 1;
}

/**
 * Lit le contenu de l'élément racine jusqu'à sa fermeture, sans récursion : la profondeur
 * d'imbrication d'un fichier hostile ne peut pas épuiser la pile.
 *
 * @param scanner - Curseur, après la balise ouvrante de la racine.
 * @param root - Racine.
 * @throws {@link ShapeError} `INVALID_SVG` pour une balise mal formée ou non fermée.
 */
function readContent(scanner: IScanner, root: IOpenElement): void {
  const open = [root];
  for (let parent = open.at(-1); parent; parent = open.at(-1)) {
    if (!nextTag(scanner)) fail(scanner, `élément « ${parent.name} » non fermé`);
    if (scanner.source.startsWith("</", scanner.index)) {
      readEndTag(scanner, parent.name);
      open.pop();
    } else {
      const { element, selfClosing } = readStartTag(scanner);
      parent.children.push(element);
      if (!selfClosing) open.push(element);
    }
  }
}

/**
 * Lit un document XML : prologue, un élément racine et ses descendants. Lecteur minimal et
 * sûr pour l'import SVG (D-021) : aucune DTD lue, aucune entité externe, aucune ressource
 * chargée, nombre d'éléments borné.
 *
 * @param source - Texte XML.
 * @param options - `maxElements`, nombre maximal d'éléments.
 * @returns L'élément racine.
 * @throws {@link ShapeError} `INVALID_SVG` si le texte n'est pas du XML bien formé, n'a pas
 * d'élément racine ou dépasse la limite d'éléments.
 * @internal
 */
export function parseXml(source: string, options: { readonly maxElements: number }): IXmlElement {
  const scanner: IScanner = { source, index: 0, elements: 0, maxElements: options.maxElements };
  if (!nextTag(scanner) || scanner.source.startsWith("</", scanner.index)) {
    fail(scanner, "élément racine absent");
  }
  const { element, selfClosing } = readStartTag(scanner);
  if (!selfClosing) readContent(scanner, element);
  if (nextTag(scanner)) fail(scanner, "contenu après l'élément racine");
  return element;
}
