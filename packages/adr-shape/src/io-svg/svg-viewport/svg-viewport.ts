import { EShapeErrorCode, ShapeError } from "../../errors";
import { NumberScanner } from "../../svg-path-data";
import { multiplyMatrices, scalingMatrix, type IMatrix2D } from "../../transform";
import type { IXmlElement } from "../../xml";
import { parseSvgLength, physicalMillimeters } from "../svg-length";

/** Fenêtre de l'élément racine : passage des unités utilisateur aux millimètres. */
interface ISvgViewport {
  /** Unités utilisateur (y vers le bas) → millimètres du document (y vers le haut). */
  readonly matrix: IMatrix2D;
  /** L'échelle dépend des points par pouce (aucune unité physique) : à signaler. */
  readonly unknownUnit: boolean;
}

/** Rectangle `viewBox`. */
interface IViewBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Positions relatives des neuf alignements (`xMinYMin` … `xMaxYMax`). */
const ALIGNMENTS: ReadonlyMap<string, readonly [number, number]> = new Map(
  (["Min", "Mid", "Max"] as const).flatMap((x, fx) =>
    (["Min", "Mid", "Max"] as const).map(
      (y, fy) => [`x${x}Y${y}`, [fx / 2, fy / 2]] as [string, readonly [number, number]],
    ),
  ),
);

/** Lecture de `preserveAspectRatio`. */
interface IAspectRatio {
  /** `none` : étirement sans échelle uniforme. */
  readonly none: boolean;
  /** Alignement horizontal (0 : gauche, 1 : droite). */
  readonly fx: number;
  /** Alignement vertical (0 : haut, 1 : bas). */
  readonly fy: number;
  /** `slice` : la plus grande échelle (sinon `meet`, la plus petite). */
  readonly slice: boolean;
}

/**
 * Lit `preserveAspectRatio` (`defer` ignoré, alignement inconnu centré).
 *
 * @param aspect - Attribut.
 * @returns La lecture.
 */
function aspectRatio(aspect: string): IAspectRatio {
  const words = aspect
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "defer");
  const [align = "xMidYMid", mode] = words;
  const [fx, fy] = ALIGNMENTS.get(align) ?? [0.5, 0.5];
  return { none: align === "none", fx, fy, slice: mode === "slice" };
}

/**
 * Lit l'attribut `viewBox`.
 *
 * @param text - Attribut, ou `undefined`.
 * @returns Le rectangle, ou `undefined` sans attribut.
 * @throws {@link ShapeError} `INVALID_SVG` s'il n'a pas quatre nombres, largeur et hauteur
 * strictement positives.
 */
function parseViewBox(text: string | undefined): IViewBox | undefined {
  if (text === undefined) return undefined;
  const scanner = new NumberScanner(text, "viewBox");
  const values: number[] = [];
  while (scanner.more()) values.push(scanner.number());
  const [x = 0, y = 0, width = 0, height = 0] = values;
  if (values.length !== 4 || width <= 0 || height <= 0) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_SVG,
      `viewBox invalide (« ${text} ») : quatre nombres, largeur et hauteur positives, attendus.`,
      { viewBox: text },
    );
  }
  return { x, y, width, height };
}

/**
 * Matrice de la `viewBox` vers la fenêtre (SVG 1.1, § 7.8), selon `preserveAspectRatio` :
 * `none` étire, sinon une échelle uniforme (`meet` : la plus petite, `slice` : la plus
 * grande) et un alignement (`xMidYMid` par défaut).
 *
 * @param box - Rectangle `viewBox`.
 * @param width - Largeur de la fenêtre (mm).
 * @param height - Hauteur de la fenêtre (mm).
 * @param aspect - Attribut `preserveAspectRatio`, ou `undefined`.
 * @returns La matrice, y vers le bas.
 */
function viewBoxMatrix(box: IViewBox, width: number, height: number, aspect = ""): IMatrix2D {
  const sx = width / box.width;
  const sy = height / box.height;
  const { none, fx, fy, slice } = aspectRatio(aspect);
  if (none) return { a: sx, b: 0, c: 0, d: sy, e: -box.x * sx, f: -box.y * sy };
  const scale = slice ? Math.max(sx, sy) : Math.min(sx, sy);
  return {
    a: scale,
    b: 0,
    c: 0,
    d: scale,
    e: (width - box.width * scale) * fx - box.x * scale,
    f: (height - box.height * scale) * fy - box.y * scale,
  };
}

/**
 * Taille de la fenêtre en millimètres : unité physique, ou pixels à `dpi`.
 *
 * @param text - Attribut `width` ou `height`.
 * @param mmPerPx - Millimètres par pixel.
 * @returns La taille, ou `undefined` (attribut absent, pourcentage…).
 */
function viewportSize(text: string | undefined, mmPerPx: number): number | undefined {
  const length = parseSvgLength(text);
  const pixels = length && (length.unit === "" || length.unit === "px");
  return physicalMillimeters(length) ?? (pixels ? length.value * mmPerPx : undefined);
}

/**
 * Passage des unités utilisateur de l'élément racine aux millimètres du document.
 *
 * Avec une `viewBox`, la fenêtre (`width` / `height` en unités physiques, sinon en pixels à
 * `dpi`, sinon la taille de la `viewBox` en pixels) fixe l'échelle ; sans `viewBox`, une
 * unité utilisateur vaut un pixel. L'axe y est retourné autour du bas de la fenêtre : son
 * coin inférieur gauche devient l'origine du document.
 *
 * @param svg - Élément racine.
 * @param dpi - Points par pouce des pixels.
 * @returns La matrice et l'indication d'une échelle déduite des pixels.
 * @throws {@link ShapeError} `INVALID_SVG` pour une `viewBox` invalide.
 * @internal
 */
export function svgViewport(svg: IXmlElement, dpi: number): ISvgViewport {
  const mmPerPx = 25.4 / dpi;
  const widthText = svg.attributes.get("width");
  const heightText = svg.attributes.get("height");
  const box = parseViewBox(svg.attributes.get("viewBox"));
  let width = viewportSize(widthText, mmPerPx);
  let height = viewportSize(heightText, mmPerPx);
  const physical =
    physicalMillimeters(parseSvgLength(widthText)) !== undefined ||
    physicalMillimeters(parseSvgLength(heightText)) !== undefined;
  let screen = scalingMatrix(mmPerPx, mmPerPx);
  if (box) {
    width ??= height === undefined ? box.width * mmPerPx : (height * box.width) / box.height;
    height ??= (width * box.height) / box.width;
    screen = viewBoxMatrix(box, width, height, svg.attributes.get("preserveAspectRatio"));
  }
  const flip: IMatrix2D = { a: 1, b: 0, c: 0, d: -1, e: 0, f: height ?? 0 };
  return { matrix: multiplyMatrices(flip, screen), unknownUnit: !(box && physical) };
}
