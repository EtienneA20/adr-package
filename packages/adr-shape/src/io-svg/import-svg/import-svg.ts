import { assertArgument, assertPositive, itemAt } from "../../assert";
import { createContour } from "../../create";
import { createDocument, createPart, type IPart } from "../../document";
import { normalizeOrientation } from "../../edit";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { idGeneratorOf } from "../../id";
import type { IPath } from "../../path";
import { DEFAULT_ARC_TOLERANCE, DEFAULT_DPI } from "../../units";
import { parseXml } from "../../xml";
import { collectPaths } from "../collect-paths";
import { nestContours } from "../nest-contours";
import { svgElementName } from "../svg-element-name";
import type { ISvgImportOptions } from "../svg-import-options";
import type { ISvgImportResult } from "../svg-import-result";
import type { ISvgImportWarning } from "../svg-import-warning";
import { ESvgImportWarningCode } from "../svg-import-warning-code";
import { svgViewport } from "../svg-viewport";

/** Taille maximale par défaut du texte (octets). */
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;

/** Nombre maximal d'éléments par défaut. */
const DEFAULT_MAX_ELEMENTS = 10_000;

/**
 * Taille d'un texte en UTF-8, sans l'encoder.
 *
 * @param text - Texte.
 * @returns Le nombre d'octets.
 */
function utf8Length(text: string): number {
  let bytes = 0;
  for (const char of text) {
    const code = Number(char.codePointAt(0));
    bytes += 1 + Number(code >= 0x80) + Number(code >= 0x800) + Number(code >= 0x10000);
  }
  return bytes;
}

/**
 * Valide les options et complète les valeurs par défaut.
 *
 * @param options - Options.
 * @returns Les réglages.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` pour une valeur invalide.
 */
function importSettings(options: ISvgImportOptions): Required<Omit<ISvgImportOptions, "createId">> {
  const {
    tolerance = DEFAULT_ARC_TOLERANCE,
    dpi = DEFAULT_DPI,
    maxBytes = DEFAULT_MAX_BYTES,
    maxElements = DEFAULT_MAX_ELEMENTS,
  } = options;
  assertPositive(tolerance, "tolerance");
  assertPositive(dpi, "dpi");
  for (const [name, value] of [
    ["maxBytes", maxBytes],
    ["maxElements", maxElements],
  ] as const) {
    assertArgument(
      Number.isInteger(value) && value > 0,
      name,
      value,
      "un entier strictement positif",
    );
  }
  return { tolerance, dpi, maxBytes, maxElements };
}

/**
 * Lève l'erreur d'un fichier refusé.
 *
 * @param message - Cause.
 * @param details - Détails.
 * @throws {@link ShapeError} `INVALID_SVG`, toujours.
 */
function reject(message: string, details: Readonly<Record<string, unknown>>): never {
  throw new ShapeError(EShapeErrorCode.INVALID_SVG, message, details);
}

/**
 * Lit un fichier SVG en pièces : une par contour.
 *
 * Le texte est traité comme une donnée non fiable : lecteur XML sans DTD ni entité externe,
 * aucune ressource chargée, taille et nombre d'éléments bornés. Sont lus : `path` (toutes
 * les commandes, relatives comprises), `rect` (coins arrondis), `circle`, `ellipse`,
 * `line`, `polyline`, `polygon`, les groupes et leurs transformations (`matrix`,
 * `translate`, `scale`, `rotate`, `skewX`, `skewY`), et les unités de `width`, `height` et
 * `viewBox` (sans unité physique : pixels à `dpi`). Les coordonnées sont converties en
 * millimètres, y vers le haut, coin inférieur gauche de la fenêtre à l'origine.
 *
 * Les sous-tracés fermés sont regroupés en contours par imbrication (pair : extérieur,
 * impair : trou), orientés (extérieur trigonométrique, trous horaires). Chaque contour donne
 * une pièce placée à l'origine, nommée d'après l'attribut `data-name` ou `id` de son élément
 * et identifiée par cet `id` s'il est libre. Les arcs de cercle gardent leur origine d'arc ;
 * les arcs elliptiques sont approchés par des cubiques. Ce qui est ignoré ou approché est
 * signalé dans `warnings`.
 *
 * @param svg - Texte SVG.
 * @param options - Tolérance des arcs, points par pouce, limites et identifiants.
 * @returns Le document et les avertissements.
 * @throws {@link ShapeError} `INVALID_SVG` si le texte dépasse `maxBytes` ou `maxElements`,
 * n'est pas du XML bien formé, n'a pas de racine `svg`, ou contient une `viewBox`, une
 * transformation ou des données de tracé mal formées ; `INVALID_ARGUMENT` pour une option
 * invalide.
 * @example
 * ```ts
 * const { document, warnings } = importSvg(await file.text());
 * for (const warning of warnings) console.warn(warning.message, warning.element);
 * ```
 * @since 0.1.0
 */
export function importSvg(svg: string, options: ISvgImportOptions = {}): ISvgImportResult {
  const { tolerance, dpi, maxBytes, maxElements } = importSettings(options);
  if (svg.length > maxBytes || utf8Length(svg) > maxBytes) {
    reject(`Le fichier SVG dépasse ${String(maxBytes)} octets.`, { maxBytes });
  }
  const root = parseXml(svg, { maxElements });
  if (svgElementName(root.name) !== "svg") {
    reject(`L'élément racine doit être « svg » (reçu : « ${root.name} »).`, { root: root.name });
  }
  const warnings = new Map<string, ISvgImportWarning>();
  const warn = (code: ESvgImportWarningCode, message: string, element?: string) => {
    const key = `${code} ${element ?? ""}`;
    if (!warnings.has(key))
      warnings.set(key, { code, message, ...(element === undefined ? {} : { element }) });
  };
  const viewport = svgViewport(root, dpi);
  if (viewport.unknownUnit) {
    warn(
      ESvgImportWarningCode.UNKNOWN_UNIT,
      `Taille sans unité physique : pixels convertis à ${String(dpi)} points par pouce.`,
    );
  }
  const sources = collectPaths(root, viewport.matrix, { tolerance, warn });
  const createId = idGeneratorOf(options);
  const withIds = (path: IPath): IPath => ({
    ...path,
    anchors: path.anchors.map((anchor) => ({ ...anchor, id: createId() })),
  });
  const used = new Set<string>();
  const parts = nestContours(sources.map(({ path }) => path)).map(({ outer, holes }): IPart => {
    const { path, element } = itemAt(sources, outer);
    const holePaths = holes.map((index) => withIds(itemAt(sources, index).path));
    const contour = normalizeOrientation(createContour(withIds(path), holePaths));
    const elementId = element.attributes.get("id");
    const id = elementId === undefined || used.has(elementId) ? createId() : elementId;
    used.add(id);
    const name = element.attributes.get("data-name") ?? elementId;
    return createPart(contour, { id, ...(name === undefined ? {} : { name }) });
  });
  return { document: createDocument({ parts }), warnings: [...warnings.values()] };
}
