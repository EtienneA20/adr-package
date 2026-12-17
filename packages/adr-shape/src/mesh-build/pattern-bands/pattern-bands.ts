import { defined, itemAt, numberAt } from "../../assert";
import type { IPart } from "../../document";
import type { ISurfacePattern } from "../../material";
import {
  createEdgeCoordinates,
  treatmentPolylines,
  type IEdgeCoordinate,
  type IPolyline,
} from "../../mesh-field";
import { insertIsoline, insertPoint, type TriangleMesh } from "../../mesh-triangulate";
import type { IVec2 } from "../../vector";
import type { IResolvedMeshOptions } from "../resolved-options";

/**
 * Bande d'un motif de surface : le motif et les coordonnées des points le long de ses bords.
 *
 * @internal
 */
export interface IPatternBand {
  /** Motif. */
  readonly pattern: ISurfacePattern;
  /** Distance et abscisse curviligne le long des bords du motif. */
  readonly coordinates: (x: number, y: number) => IEdgeCoordinate | undefined;
  /**
   * Coins de la bande aux extrémités des plages, des deux côtés du bord (celui qui tombe hors
   * de la pièce est ignoré à l'insertion).
   */
  readonly corners: readonly IVec2[];
}

/**
 * Coins de la bande à une extrémité de polyligne : l'extrémité décalée de la largeur, de part
 * et d'autre, perpendiculairement au premier côté non nul.
 *
 * @param end - Extrémité.
 * @param points - Points suivants, depuis l'extrémité.
 * @param width - Largeur de la bande (mm).
 * @returns Les deux coins, ou aucun si la polyligne est réduite à un point.
 */
function endCorners(end: IVec2, points: readonly IVec2[], width: number): IVec2[] {
  const next = points.find((point) => point.x !== end.x || point.y !== end.y);
  if (next === undefined) return [];
  const length = Math.hypot(next.x - end.x, next.y - end.y);
  const [nx, ny] = [-(next.y - end.y) / length, (next.x - end.x) / length];
  return [
    { x: end.x + nx * width, y: end.y + ny * width },
    { x: end.x - nx * width, y: end.y - ny * width },
  ];
}

/**
 * Coins de la bande aux extrémités des polylignes ouvertes. Posés comme sommets, ils
 * raccordent exactement la limite de la bande et les coupes d'extrémité : sans eux, une corde
 * trancherait le coin, et un triangle extérieur pourrait y avoir son centre dans la bande.
 *
 * @param polylines - Polylignes des bords du motif.
 * @param width - Largeur de la bande (mm).
 * @returns Les coins.
 * @internal
 */
export function bandCorners(polylines: readonly IPolyline[], width: number): IVec2[] {
  return polylines.flatMap(({ points, closed }) => {
    if (closed) return [];
    const reversed = [...points].reverse();
    return [
      ...endCorners(itemAt(points, 0), points.slice(1), width),
      ...endCorners(itemAt(reversed, 0), reversed.slice(1), width),
    ];
  });
}

/**
 * Bandes des motifs d'une pièce. La portée des coordonnées dépasse la largeur d'une longueur
 * d'arête : tout sommet d'un triangle de la bande a ainsi ses coordonnées de texture.
 *
 * @param part - Pièce (contour et plages de bord).
 * @param patterns - Motifs.
 * @param options - Réglages du maillage.
 * @returns Les bandes, dans l'ordre des motifs.
 * @internal
 */
export function patternBands(
  part: Pick<IPart, "contour" | "edgeRanges">,
  patterns: readonly ISurfacePattern[],
  options: IResolvedMeshOptions,
): IPatternBand[] {
  return patterns.map((pattern) => {
    const polylines = treatmentPolylines(part, pattern, options.tolerance);
    return {
      pattern,
      coordinates: createEdgeCoordinates(
        polylines,
        pattern.width + options.maxEdgeLength + options.tolerance,
      ),
      corners: bandCorners(polylines, pattern.width),
    };
  });
}

/**
 * Distance au bord d'un point en face des bords du motif, `Infinity` ailleurs (au-delà d'une
 * extrémité de plage ou hors de portée). Sa ligne de niveau `width` borde toute la bande :
 * l'isoligne de distance le long du bord, et aux extrémités d'une plage les coupes
 * perpendiculaires, où le champ saute de la distance à `Infinity` (la recherche du passage par
 * zéro, par encadrement, y converge aussi). La coupe traverse le pourtour : un sommet y est
 * posé, et les flancs du motif s'arrêtent exactement à l'extrémité de la plage.
 *
 * @param band - Bande.
 * @param x - Abscisse (mm).
 * @param y - Ordonnée (mm).
 * @returns La distance (mm), ou `Infinity`.
 * @internal
 */
export function bandOffset(band: IPatternBand, x: number, y: number): number {
  const coordinate = band.coordinates(x, y);
  return coordinate?.inside === true ? coordinate.distance : Infinity;
}

/**
 * Triangle d'où chercher un point : celui d'un sommet le plus proche (la marche part ainsi à
 * côté du point, sans risquer d'être arrêtée par un creux du pourtour).
 *
 * @param mesh - Triangulation.
 * @param point - Point (mm).
 * @returns Le triangle de départ.
 */
function startNear(mesh: TriangleMesh, point: IVec2): number {
  let nearest = 0;
  let best = Infinity;
  mesh.xs.forEach((x, vertex) => {
    const distance = Math.hypot(x - point.x, numberAt(mesh.ys, vertex) - point.y);
    if (distance < best) [nearest, best] = [vertex, distance];
  });
  return mesh.triangleAt(nearest);
}

/**
 * Insère le bord de chaque bande dans la triangulation : ses coins, puis la ligne de niveau de
 * `bandOffset`. Aucun triangle ne chevauche ensuite la limite d'une bande, ni une extrémité
 * de plage.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param bands - Bandes.
 * @param tolerance - Tolérance (mm), plus courte moitié d'arête acceptée.
 * @internal
 */
export function insertBandLines(
  mesh: TriangleMesh,
  bands: readonly IPatternBand[],
  tolerance: number,
): void {
  for (const band of bands) {
    for (const corner of band.corners)
      insertPoint(mesh, corner, startNear(mesh, corner), tolerance);
    insertIsoline(mesh, (x, y) => bandOffset(band, x, y), band.pattern.width, tolerance);
  }
}

/**
 * Abscisses ramenées au même tour qu'une référence sur une polyligne fermée : un triangle qui
 * chevauche le point de départ de la boucle n'étire pas la texture sur tout le tour.
 *
 * @param reference - Abscisse de référence (mm).
 * @param value - Abscisse à ramener (mm).
 * @param period - Longueur de la boucle (0 : polyligne ouverte, rien à ramener).
 * @returns L'abscisse ramenée (mm).
 */
function unwrap(reference: number, value: number, period: number): number {
  if (period > 0 && value - reference > period / 2) return value - period;
  if (period > 0 && reference - value > period / 2) return value + period;
  return value;
}

/**
 * Coordonnées de texture des coins d'un triangle ou d'un flanc dans une bande : abscisse le
 * long du bord et distance au bord (mm), abscisses ramenées au tour du premier coin.
 *
 * @param band - Bande.
 * @param points - Coins, deux valeurs (x, y) par coin.
 * @returns Pour chaque coin, l'abscisse et la distance.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si un coin est hors de portée (jamais pour un
 * coin d'un triangle de la bande).
 * @internal
 */
export function bandCoordinates(band: IPatternBand, points: readonly number[]): [number, number][] {
  const coordinates: IEdgeCoordinate[] = [];
  for (let index = 0; index < points.length; index += 2) {
    const coordinate = band.coordinates(numberAt(points, index), numberAt(points, index + 1));
    coordinates.push(defined(coordinate, "coordonnées d'un coin de motif"));
  }
  const first = itemAt(coordinates, 0);
  return coordinates.map(({ abscissa, distance }) => [
    unwrap(first.abscissa, abscissa, first.period),
    distance,
  ]);
}
