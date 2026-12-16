import { itemAt, numberAt } from "../../assert";
import { pathLoop } from "../../mesh-field";
import { polygonArea } from "../../polygon";
import type { IVec2 } from "../../vector";
import { ESectionInterpolation, type ILoftVolume } from "../../volume";

/**
 * Sections d'un loft prêtes à interpoler : même nombre de points, mêmes points homologues
 * (départ au point le plus haut, sens trigonométrique, abscisse curviligne régulière), x
 * ramené à [0, 1] sur la largeur de la section.
 *
 * @internal
 */
export interface ILoftSections {
  /** Positions des sections le long de l'axe (de 0 à 1, croissantes). */
  readonly positions: readonly number[];
  /** Points de chaque section : x de 0 à 1 sur la largeur, y en mm (altitude). */
  readonly points: readonly (readonly IVec2[])[];
}

/**
 * Rééchantillonne un contour fermé à `count` points régulièrement espacés le long de son
 * pourtour, en partant du premier point.
 *
 * @param polygon - Contour fermé (sans point répété : aucun côté de longueur nulle).
 * @param count - Nombre de points.
 * @returns Les points.
 */
function resample(polygon: readonly IVec2[], count: number): IVec2[] {
  const closed = [...polygon, itemAt(polygon, 0)];
  const lengths = [0];
  for (let index = 1; index < closed.length; index++) {
    const [a, b] = [itemAt(closed, index - 1), itemAt(closed, index)];
    lengths.push(numberAt(lengths, index - 1) + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = numberAt(lengths, lengths.length - 1);
  let segment = 1;
  return Array.from({ length: count }, (_, index) => {
    const target = (total * index) / count;
    while (numberAt(lengths, segment) < target) segment++;
    const [a, b] = [itemAt(closed, segment - 1), itemAt(closed, segment)];
    const span = numberAt(lengths, segment) - numberAt(lengths, segment - 1);
    const t = (target - numberAt(lengths, segment - 1)) / span;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  });
}

/**
 * Points homologues d'une section : départ au point le plus haut (le plus à gauche à
 * égalité), rééchantillonnée, x ramené à [0, 1].
 *
 * @param polygon - Section aplatie, dans le sens trigonométrique.
 * @param count - Nombre de points.
 * @returns Les points, ou `undefined` pour une section sans aire.
 */
function normalizeSection(polygon: readonly IVec2[], count: number): IVec2[] | undefined {
  const xs = polygon.map(({ x }) => x);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  // Une aire positive garantit une largeur non nulle.
  if (!(polygonArea(polygon) > 0)) return undefined;
  const top = polygon.reduce((best, point, index) => {
    const current = itemAt(polygon, best);
    return point.y > current.y || (point.y === current.y && point.x < current.x) ? index : best;
  }, 0);
  const rotated = [...polygon.slice(top), ...polygon.slice(0, top)];
  return resample(rotated, count).map(({ x, y }) => ({ x: (x - minX) / (maxX - minX), y }));
}

/**
 * Prépare les sections d'un loft.
 *
 * @param volume - Loft.
 * @param count - Points par section.
 * @param tolerance - Tolérance d'aplatissement (mm).
 * @returns Les sections, ou l'index de la première section plate.
 * @internal
 */
export function prepareLoftSections(
  volume: ILoftVolume,
  count: number,
  tolerance: number,
): ILoftSections | number {
  const points: IVec2[][] = [];
  for (const [index, { path }] of volume.sections.entries()) {
    const section = normalizeSection(pathLoop(path, tolerance, true), count);
    if (section === undefined) return index;
    points.push(section);
  }
  return { positions: volume.sections.map(({ position }) => position), points };
}

/**
 * Section interpolée à une position de l'axe : linéaire entre les deux sections voisines, ou
 * lisse (spline d'Hermite dont les tangentes, différences finies des points homologues entre
 * sections voisines, sont celles de Catmull-Rom : la surface passe par chaque section et n'y
 * fait pas de pli).
 *
 * @param sections - Sections préparées.
 * @param position - Position (bornée à celles des sections extrêmes).
 * @param interpolation - Interpolation.
 * @returns Les points.
 * @internal
 */
export function interpolateSection(
  sections: ILoftSections,
  position: number,
  interpolation: ESectionInterpolation,
): IVec2[] {
  const { positions, points } = sections;
  const last = positions.length - 1;
  let index = 0;
  while (index < last - 1 && numberAt(positions, index + 1) < position) index++;
  const [p0, p1] = [numberAt(positions, index), numberAt(positions, index + 1)];
  const t = Math.min(1, Math.max(0, (position - p0) / (p1 - p0)));
  const [from, to] = [itemAt(points, index), itemAt(points, index + 1)];
  if (interpolation === ESectionInterpolation.LINEAR) {
    return from.map((a, k) => {
      const b = itemAt(to, k);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    });
  }
  const tangent = (section: number, k: number, axis: "x" | "y"): number => {
    const [before, after] = [Math.max(0, section - 1), Math.min(last, section + 1)];
    const delta = itemAt(itemAt(points, after), k)[axis] - itemAt(itemAt(points, before), k)[axis];
    return delta / (numberAt(positions, after) - numberAt(positions, before));
  };
  const h = p1 - p0;
  const [h00, h10, h01, h11] = [
    2 * t ** 3 - 3 * t ** 2 + 1,
    t ** 3 - 2 * t ** 2 + t,
    -2 * t ** 3 + 3 * t ** 2,
    t ** 3 - t ** 2,
  ];
  return from.map((a, k) => {
    const b = itemAt(to, k);
    const value = (axis: "x" | "y"): number =>
      h00 * a[axis] +
      h10 * h * tangent(index, k, axis) +
      h01 * b[axis] +
      h11 * h * tangent(index + 1, k, axis);
    return { x: value("x"), y: value("y") };
  });
}
