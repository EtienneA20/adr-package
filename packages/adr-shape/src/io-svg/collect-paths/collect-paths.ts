import { transformPath } from "../../edit";
import type { IPath } from "../../path";
import type { SvgPathSegment } from "../../svg-path-data";
import { multiplyMatrices, translationMatrix, type IMatrix2D } from "../../transform";
import { EPSILON } from "../../units";
import type { IXmlElement } from "../../xml";
import { classifyAnchor } from "../anchor-classification";
import { shapeSegments } from "../shape-segments";
import { buildSubpaths } from "../subpath-builder";
import { svgElementLabel, svgElementName } from "../svg-element-name";
import { ESvgImportWarningCode } from "../svg-import-warning-code";
import { userLength } from "../svg-length";
import { parseTransform } from "../svg-transform";

/** Tracé fermé lu, en millimètres, avec l'élément qui l'a dessiné. */
interface ISourcePath {
  /** Tracé (identifiants d'ancres provisoires). */
  readonly path: IPath;
  /** Élément d'origine (nom et identifiant de la pièce). */
  readonly element: IXmlElement;
}

/** Réglages et sortie du parcours. */
interface ICollectContext {
  /** Écart maximal de l'approximation des arcs (mm). */
  readonly tolerance: number;
  /** Ajoute un avertissement (sans doublon). */
  readonly warn: (code: ESvgImportWarningCode, message: string, element: string) => void;
}

/** Éléments dont on lit les enfants. */
const CONTAINERS = new Set(["svg", "g", "a", "switch"]);

/** Éléments sans rendu direct, ignorés sans avertissement. */
const SILENT = new Set([
  "defs",
  "desc",
  "filter",
  "linearGradient",
  "marker",
  "metadata",
  "pattern",
  "radialGradient",
  "symbol",
  "title",
]);

/**
 * Plus grand facteur d'agrandissement d'une matrice (plus grande valeur singulière), pour
 * ramener la tolérance en millimètres aux unités utilisateur.
 *
 * @param matrix - Matrice.
 * @returns Le facteur.
 */
function maxScale({ a, b, c, d }: IMatrix2D): number {
  const sum = a * a + b * b + c * c + d * d;
  const determinant = a * d - b * c;
  return Math.sqrt((sum + Math.sqrt(Math.max(0, sum * sum - 4 * determinant * determinant))) / 2);
}

/** Élément de forme à lire. */
interface IShape {
  readonly element: IXmlElement;
  /** Ses segments (unités de l'élément). */
  readonly segments: readonly SvgPathSegment[];
  /** Désignation de l'élément. */
  readonly label: string;
}

/**
 * Lit les tracés d'un élément de forme et les porte en millimètres. Les sous-tracés ouverts
 * sont signalés et ignorés ; un arc qui ne reste pas circulaire est signalé.
 *
 * @param shape - Élément, segments et désignation.
 * @param matrix - Unités de l'élément → millimètres.
 * @param context - Réglages et avertissements.
 * @returns Les tracés fermés.
 */
function shapePaths(
  { element, segments, label }: IShape,
  matrix: IMatrix2D,
  context: ICollectContext,
): ISourcePath[] {
  const tolerance = context.tolerance / Math.max(maxScale(matrix), EPSILON);
  const { subpaths, elliptic } = buildSubpaths(segments, tolerance);
  let approximated = elliptic;
  const result: ISourcePath[] = [];
  for (const { anchors, closed } of subpaths) {
    if (!closed) {
      context.warn(ESvgImportWarningCode.OPEN_PATH_IGNORED, "Tracé ouvert ignoré.", label);
      continue;
    }
    const path = transformPath({ anchors, closed }, matrix);
    approximated ||= anchors.some(({ arc }) => arc) && !path.anchors.some(({ arc }) => arc);
    result.push({ path: { ...path, anchors: path.anchors.map(classifyAnchor) }, element });
  }
  if (approximated) {
    context.warn(
      ESvgImportWarningCode.ELLIPTIC_ARC_APPROXIMATED,
      "Arc non circulaire approché par des courbes de Bézier.",
      label,
    );
  }
  return result;
}

/**
 * Décalage d'un `svg` imbriqué (attributs `x` et `y`) ; sa propre `viewBox` n'est pas lue.
 *
 * @param element - Élément `svg` imbriqué.
 * @param matrix - Matrice de l'élément.
 * @returns La matrice de ses enfants.
 */
function nestedOffset(element: IXmlElement, matrix: IMatrix2D): IMatrix2D {
  const x = userLength(element.attributes.get("x"));
  const y = userLength(element.attributes.get("y"));
  return multiplyMatrices(matrix, translationMatrix(x, y));
}

/**
 * Parcourt l'arbre SVG (sans récursion) et lit les tracés fermés de ses formes, en
 * millimètres : transformations des groupes composées, éléments masqués (`display="none"`)
 * et éléments d'autres espaces de noms ignorés, éléments non pris en charge signalés.
 *
 * @param root - Élément racine.
 * @param matrix - Unités de la racine → millimètres.
 * @param context - Réglages et avertissements.
 * @returns Les tracés fermés, dans l'ordre du document.
 * @throws {@link ShapeError} `INVALID_SVG` pour une transformation ou une forme mal formée.
 * @internal
 */
export function collectPaths(
  root: IXmlElement,
  matrix: IMatrix2D,
  context: ICollectContext,
): ISourcePath[] {
  const result: ISourcePath[] = [];
  const stack = [{ element: root, parent: matrix }];
  for (let item = stack.pop(); item; item = stack.pop()) {
    const { element, parent } = item;
    const name = svgElementName(element.name);
    const { attributes } = element;
    if (name === undefined || attributes.get("display") === "none") continue;
    const local = multiplyMatrices(parent, parseTransform(attributes.get("transform")));
    const label = svgElementLabel(name, attributes.get("id"));
    const segments = shapeSegments(element, name);
    if (CONTAINERS.has(name)) {
      const inner = name === "svg" && element !== root ? nestedOffset(element, local) : local;
      stack.push(...element.children.map((child) => ({ element: child, parent: inner })).reverse());
    } else if (segments) result.push(...shapePaths({ element, segments, label }, local, context));
    else if (name === "style") {
      context.warn(ESvgImportWarningCode.STYLE_IGNORED, "Feuille de style ignorée.", label);
    } else if (!SILENT.has(name)) {
      context.warn(ESvgImportWarningCode.UNSUPPORTED_ELEMENT, `Élément « ${name} » ignoré.`, label);
    }
  }
  return result;
}
