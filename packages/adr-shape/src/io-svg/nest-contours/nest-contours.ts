import { itemAt, valueOf } from "../../assert";
import { flattenPath, type IPath } from "../../path";
import { polygonArea, windingNumber } from "../../polygon";
import { EPSILON } from "../../units";
import type { IVec2 } from "../../vector";

/** Contour formé : indices d'un tracé extérieur et de ses trous. */
interface INestedContour {
  readonly outer: number;
  readonly holes: readonly number[];
}

/** Tracé aplati, avec son aire et sa boîte (préfiltre des tests d'inclusion). */
interface IFlatPath {
  readonly index: number;
  readonly points: readonly IVec2[];
  readonly area: number;
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

/**
 * Aplatit un tracé et mesure son aire et sa boîte.
 *
 * @param path - Tracé fermé.
 * @param index - Rang du tracé.
 * @returns Le tracé aplati.
 */
function flatten(path: IPath, index: number): IFlatPath {
  const { points } = flattenPath(path);
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  return {
    index,
    points,
    area: Math.abs(polygonArea(points)),
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

/**
 * Indique si un tracé en contient un autre plus petit : boîte englobante, puis indice
 * d'enroulement d'un point du petit.
 *
 * @param outer - Tracé candidat.
 * @param inner - Tracé testé, d'aire strictement plus petite.
 * @returns `true` si `inner` est dans `outer`.
 */
function contains(outer: IFlatPath, inner: IFlatPath): boolean {
  const boxed =
    outer.minX <= inner.minX &&
    outer.minY <= inner.minY &&
    outer.maxX >= inner.maxX &&
    outer.maxY >= inner.maxY;
  return boxed && windingNumber(itemAt(inner.points, 0), outer.points) !== 0;
}

/**
 * Regroupe des tracés fermés en contours par imbrication, comme la règle de remplissage
 * `evenodd` : un tracé contenu dans un nombre pair d'autres est un extérieur, dans un nombre
 * impair un trou du plus petit qui le contient. Un tracé d'aire nulle est écarté. Les
 * tracés sont traités du plus grand au plus petit, pour que le parent de chacun soit connu
 * avant lui.
 *
 * @param paths - Tracés fermés (mm).
 * @returns Les contours, dans l'ordre des tracés extérieurs.
 * @internal
 */
export function nestContours(paths: readonly IPath[]): INestedContour[] {
  const flats = paths
    .map(flatten)
    .filter(({ area }) => area > EPSILON)
    .sort((a, b) => b.area - a.area);
  const depth = new Map<number, number>();
  const parent = new Map<number, number>();
  flats.forEach((flat, rank) => {
    const container = flats
      .slice(0, rank)
      .reverse()
      .find((candidate) => candidate.area > flat.area && contains(candidate, flat));
    depth.set(flat.index, container ? valueOf(depth, container.index) + 1 : 0);
    if (container) parent.set(flat.index, container.index);
  });
  return flats
    .filter(({ index }) => valueOf(depth, index) % 2 === 0)
    .map(({ index }) => index)
    .sort((a, b) => a - b)
    .map((outer) => ({
      outer,
      holes: flats
        .filter(({ index }) => parent.get(index) === outer && valueOf(depth, index) % 2 === 1)
        .map(({ index }) => index)
        .sort((a, b) => a - b),
    }));
}
