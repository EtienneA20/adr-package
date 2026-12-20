import { itemAt } from "../../assert";
import type { IIdOptions } from "../../create";
import { normalizeOrientation, reversePath } from "../../edit";
import { idGeneratorOf } from "../../id";
import { signedArea } from "../../measure";
import { flattenPath, samplePath, type IContour, type IPath } from "../../path";
import { windingNumber } from "../../polygon";
import { EBooleanOperation } from "../boolean-operation";
import { regionLoops } from "../region-loops";
import { regionSegments, splitRegions, type SegmentSide } from "../region-segments";

/** Aire sous laquelle une boucle est un résidu de calcul (mm²). */
const NEGLIGIBLE_AREA = 1e-4;

/**
 * Segments gardés par chaque opération, selon leur situation par rapport à l'autre forme. Un
 * bord commun n'est gardé qu'une fois, avec la première forme.
 */
const KEPT: Readonly<
  Record<EBooleanOperation, readonly [readonly SegmentSide[], readonly SegmentSide[]]>
> = {
  [EBooleanOperation.UNION]: [["outside", "same-edge"], ["outside"]],
  [EBooleanOperation.SUBTRACT]: [["outside", "opposite-edge"], ["inside"]],
  [EBooleanOperation.INTERSECT]: [["inside", "same-edge"], ["inside"]],
};

/**
 * Tracés d'une région, matière à gauche.
 *
 * @param region - Contour, ou contours disjoints.
 * @returns Les tracés, extérieurs et trous.
 */
function regionPaths(region: IContour | readonly IContour[]): IPath[] {
  const contours = "outer" in region ? [region] : region;
  return contours.map(normalizeOrientation).flatMap(({ outer, holes }) => [outer, ...holes]);
}

/**
 * Regroupe les tracés en contours : chaque trou va au plus petit extérieur qui le contient.
 *
 * @param paths - Tracés, matière à gauche.
 * @returns Les contours, du plus grand au plus petit.
 */
function assemble(paths: readonly IPath[]): IContour[] {
  const measured = paths
    .map((path) => ({ path, area: signedArea(path) }))
    .filter(({ area }) => Math.abs(area) > NEGLIGIBLE_AREA);
  const outers = measured
    .filter(({ area }) => area > 0)
    .sort((a, b) => b.area - a.area)
    .map(({ path }) => ({ path, polygon: flattenPath(path).points, holes: [] as IPath[] }));
  for (const { path, area } of measured) {
    if (area > 0) continue;
    // Milieu d'un segment : une ancre du trou peut toucher l'extérieur.
    const { point } = samplePath(path, { anchorId: itemAt(path.anchors, 0).id, t: 0.5 });
    // Extérieurs triés par aire décroissante : le dernier qui contient le trou est le plus petit.
    outers
      .filter(({ polygon }) => windingNumber(point, polygon) !== 0)
      .at(-1)
      ?.holes.push(path);
  }
  return outers.map(({ path, holes }) => ({ outer: path, holes }));
}

/**
 * Réunit, soustrait ou croise deux formes, trous compris : encoche dans une plaque, pièces
 * soudées en une seule, partie commune de deux profils.
 *
 * Les courbes ne sont pas converties en polygones : les tracés sont coupés exactement à leurs
 * points communs (de Casteljau), puis les segments gardés sont rechaînés. Les ancres, les
 * poignées et les origines d'arc sont conservées, sauf aux nouveaux coins. Les bords superposés
 * et les sommets qui touchent un côté sont reconnus à deux micromètres près. Chaque forme doit
 * être valide (voir `validateContour`).
 *
 * @param a - Première forme : un contour, ou plusieurs contours disjoints.
 * @param b - Seconde forme, dans le même repère.
 * @param operation - Opération.
 * @param options - Générateur des identifiants d'ancres créées. Celles de `a`, puis de `b`,
 * gardent le leur tant qu'il est unique.
 * @returns Les contours, du plus grand au plus petit ; aucun s'il ne reste pas de matière.
 * @throws {@link ShapeError} `INVALID_PATH` si un tracé est ouvert, ou si les deux formes sont
 * presque confondues sans l'être (bords qui se frôlent à quelques micromètres).
 * @example
 * ```ts
 * const slot = createContour(createRectanglePath(vec2(40, -1), 20, 11));
 * const [notched] = combineContours(plate, slot, EBooleanOperation.SUBTRACT);
 * ```
 * @since 0.2.0
 */
export function combineContours(
  a: IContour | readonly IContour[],
  b: IContour | readonly IContour[],
  operation: EBooleanOperation,
  options: IIdOptions = {},
): readonly IContour[] {
  const [pathsA, pathsB] = splitRegions(regionPaths(a), regionPaths(b), options);
  const [sidesA, sidesB] = KEPT[operation];
  const keptA = regionSegments(pathsA, pathsB).filter(({ side }) => sidesA.includes(side));
  // Le bord d'une forme retirée se parcourt à l'envers : la matière est de l'autre côté.
  const orientedB = operation === EBooleanOperation.SUBTRACT ? pathsB.map(reversePath) : pathsB;
  const keptB = regionSegments(orientedB, pathsA).filter(({ side }) => sidesB.includes(side));
  return assemble(regionLoops([...keptA, ...keptB], idGeneratorOf(options)));
}
