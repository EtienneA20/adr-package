import { assertFinite, assertPositive, itemAt } from "../../assert";
import { createPolylinePath } from "../../create";
import { normalizeOrientation } from "../../edit";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { fitPolyline, simplifyPolyline } from "../../fit";
import { flattenPath, type IContour, type IPath } from "../../path";
import { polygonArea, windingNumber } from "../../polygon";
import { DEFAULT_FLATTEN_TOLERANCE, EPSILON } from "../../units";
import { vec2Distance, type IVec2 } from "../../vector";
import { boundaryLoops } from "../boundary-loops";
import { EOffsetJoin } from "../offset-join";
import type { IOffsetOptions } from "../offset-options";
import { rawOffset, type IRawOffsetOptions } from "../raw-offset";

/** Limite d'onglet par défaut, en multiples de `|distance|`. */
const DEFAULT_MITER_LIMIT = 4;

/**
 * Polygone d'un tracé fermé, aplati sans sommets confondus consécutifs.
 *
 * @param path - Tracé fermé.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @returns Les sommets.
 */
function polygonOf(path: IPath, tolerance: number): IVec2[] {
  const { points } = flattenPath(path, { tolerance });
  return points.filter(
    (point, index) => vec2Distance(point, itemAt(points, (index + 1) % points.length)) >= EPSILON,
  );
}

/**
 * Tracé d'une boucle de frontière : polygone débarrassé des sommets alignés, ou cubiques
 * réajustées.
 *
 * @param loop - Boucle.
 * @param tolerance - Écart admis pour cette étape (mm).
 * @param options - Options de l'appelant (réajustement, identifiants).
 * @returns Le tracé fermé.
 */
function pathOf(loop: readonly IVec2[], tolerance: number, options: IOffsetOptions): IPath {
  if (options.fit)
    return fitPolyline(loop, { closed: true, tolerance, createId: options.createId });
  const simplified = simplifyPolyline([...loop, itemAt(loop, 0)], tolerance / 100).slice(0, -1);
  return createPolylinePath(simplified, { createId: options.createId });
}

/**
 * Regroupe les boucles en contours : chaque trou (boucle horaire) va au plus petit extérieur
 * qui le contient. Les boucles d'aire négligeable (moins de `tolerance²`) sont écartées.
 *
 * @param loops - Boucles de frontière.
 * @param tolerance - Tolérance (mm).
 * @param options - Options de l'appelant.
 * @returns Les contours, du plus grand au plus petit.
 */
function assemble(
  loops: readonly IVec2[][],
  tolerance: number,
  options: IOffsetOptions,
): IContour[] {
  const measured = loops
    .map((loop) => ({ loop, area: polygonArea(loop) }))
    .filter(({ area }) => Math.abs(area) >= tolerance * tolerance);
  const outers = measured.filter(({ area }) => area > 0).sort((a, b) => b.area - a.area);
  // Extérieurs triés par aire décroissante : le dernier qui contient le trou est le plus petit.
  const holes = measured
    .filter(({ area }) => area < 0)
    .map(({ loop }) => ({
      loop,
      owner: outers.reduce(
        (found, outer, index) => (windingNumber(itemAt(loop, 0), outer.loop) === 0 ? found : index),
        -1,
      ),
    }));
  return outers.map(({ loop }, index) => ({
    outer: pathOf(loop, tolerance, options),
    holes: holes
      .filter(({ owner }) => owner === index)
      .map((hole) => pathOf(hole.loop, tolerance, options)),
  }));
}

/**
 * Décale un contour : vers l'extérieur de la matière pour une distance positive (la pièce
 * grossit, les trous rétrécissent), vers l'intérieur pour une distance négative. Usages :
 * marge de découpe, épaisseur de paroi, gabarit agrandi.
 *
 * Méthode (Chen et McMains, « Polygon offsetting by computing winding numbers », 2005) : les
 * tracés, orientés selon la convention (`normalizeOrientation`), sont aplatis, chaque côté
 * est décalé avec une jointure aux coins saillants, puis la frontière de la région
 * d'enroulement positif est extraite. Le résultat peut compter plusieurs contours (un
 * étranglement se sépare) ou aucun (le contour disparaît). L'écart au décalage exact est
 * borné par `tolerance` (moitié pour l'aplatissement et les arcs de coin, moitié pour le
 * réajustement éventuel en cubiques). Pas d'opération booléenne générale.
 *
 * @param contour - Contour à décaler.
 * @param distance - Distance (mm) : positive vers l'extérieur, négative vers l'intérieur.
 * @param options - Jointure, limite d'onglet, tolérance, réajustement et identifiants.
 * @returns Les contours décalés (polygones, ou cubiques avec `fit`), du plus grand au plus
 *   petit ; le contour d'origine pour une distance nulle.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la distance n'est pas finie, la tolérance
 * pas strictement positive ou la limite d'onglet inférieure à 1 ; `INVALID_PATH` si un tracé
 * est ouvert.
 * @example
 * ```ts
 * const [withMargin] = offsetContour(part, 3, { join: EOffsetJoin.ROUND, fit: true });
 * ```
 * @since 0.1.0
 */
export function offsetContour(
  contour: IContour,
  distance: number,
  options: IOffsetOptions = {},
): readonly IContour[] {
  assertFinite(distance, "distance");
  const tolerance = options.tolerance ?? DEFAULT_FLATTEN_TOLERANCE;
  assertPositive(tolerance, "tolerance");
  const miterLimit = options.miterLimit ?? DEFAULT_MITER_LIMIT;
  if (!(miterLimit >= 1)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `« miterLimit » doit valoir au moins 1 (reçu : ${String(miterLimit)}).`,
      { name: "miterLimit", value: miterLimit },
    );
  }
  if (distance === 0) return [contour];
  const oriented = normalizeOrientation(contour);
  const raw: IRawOffsetOptions = {
    distance,
    join: options.join ?? EOffsetJoin.ROUND,
    miterLimit,
    tolerance: tolerance / 2,
  };
  const polygons = [oriented.outer, ...oriented.holes]
    .map((path) => polygonOf(path, tolerance / 2))
    .filter((polygon) => polygon.length >= 2)
    .map((polygon) => rawOffset(polygon, raw));
  return assemble(boundaryLoops(polygons), options.fit ? tolerance / 2 : tolerance, options);
}
