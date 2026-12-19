import earcut from "earcut";

import { itemAt, numberAt } from "../../assert";
import type { IPart } from "../../document";
import { ESurfaceZone } from "../../material";
import { type IMeshData } from "../../mesh-data";
import { contourLoops } from "../../mesh-field";
import type { ILoftVolume } from "../../volume";
import { loftFrame, requireLoftSections, stationSpan, type ILoftFrame } from "../loft-frame";
import { interpolateSection, type ILoftSections } from "../loft-sections";
import type { IResolvedMeshOptions } from "../resolved-options";
import { SurfaceBuilder } from "../surface-builder";

/**
 * Anneaux du loft : à chaque station, la section interpolée posée en travers de l'axe et
 * étirée sur la largeur du contour le long de la perpendiculaire.
 *
 * @param part - Pièce.
 * @param volume - Loft.
 * @param sections - Sections préparées.
 * @param options - Réglages.
 * @returns Les anneaux (x, y, z en mm) et la position de chaque station.
 * @throws {@link ShapeError} `INVALID_VOLUME` (`LOFT_OUTSIDE_CONTOUR`) si une perpendiculaire ne
 * traverse pas le contour exactement deux fois.
 */
function loftRings(
  part: Pick<IPart, "contour">,
  volume: ILoftVolume,
  sections: ILoftSections,
  options: IResolvedMeshOptions,
): { rings: number[][]; stations: number[] } {
  const frame = loftFrame(volume);
  const loops = contourLoops(part.contour, options.tolerance);
  const [first, last] = [
    numberAt(sections.positions, 0),
    numberAt(sections.positions, sections.positions.length - 1),
  ];
  const stations = Array.from(
    { length: options.loftStations },
    (_, k) => first + ((last - first) * k) / (options.loftStations - 1),
  );
  const offset = volume.offset ?? 0;
  const rings = stations.map((position) => {
    const { centre, from, to } = stationSpan(loops, frame, position);
    return interpolateSection(sections, position, volume.interpolation).flatMap(({ x, y }) => {
      const t = from + x * (to - from);
      return [centre.x + frame.left.x * t, centre.y + frame.left.y * t, y + offset];
    });
  });
  return { rings, stations };
}

/**
 * Abscisses curvilignes cumulées le long d'un anneau, retour au premier point compris.
 *
 * @param ring - Anneau (trois valeurs par point).
 * @returns `count + 1` longueurs (mm).
 */
function ringLengths(ring: readonly number[]): number[] {
  const count = ring.length / 3;
  const lengths = [0];
  for (let index = 1; index <= count; index++) {
    const [a, b] = [3 * (index - 1), 3 * (index % count)];
    const step = Math.hypot(
      numberAt(ring, b) - numberAt(ring, a),
      numberAt(ring, b + 1) - numberAt(ring, a + 1),
      numberAt(ring, b + 2) - numberAt(ring, a + 2),
    );
    lengths.push(numberAt(lengths, index - 1) + step);
  }
  return lengths;
}

/**
 * Ajoute la surface latérale : deux triangles entre chaque paire de points homologues de deux
 * anneaux voisins. Coordonnées de texture : abscisse curviligne le long de l'anneau, position
 * le long de l'axe (mm).
 *
 * @param builder - Surface (sommet `k · n + i` : point i de l'anneau k).
 * @param rings - Anneaux.
 * @param along - Position de chaque anneau le long de l'axe (mm).
 */
function addLateral(
  builder: SurfaceBuilder,
  rings: readonly number[][],
  along: readonly number[],
): void {
  const count = itemAt(rings, 0).length / 3;
  for (let k = 0; k + 1 < rings.length; k++) {
    const [u0, u1] = [ringLengths(itemAt(rings, k)), ringLengths(itemAt(rings, k + 1))];
    const [v0, v1] = [numberAt(along, k), numberAt(along, k + 1)];
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      const [a, b, c, d] = [
        k * count + i,
        k * count + next,
        (k + 1) * count + next,
        (k + 1) * count + i,
      ];
      const [ua, ub, uc, ud] = [
        numberAt(u0, i),
        numberAt(u0, i + 1),
        numberAt(u1, i + 1),
        numberAt(u1, i),
      ];
      builder.addTriangle(0, [a, b, c], [ua, v0, ub, v0, uc, v1]);
      builder.addTriangle(0, [a, c, d], [ua, v0, uc, v1, ud, v1]);
    }
  }
}

/**
 * Ajoute une extrémité : l'anneau triangulé par earcut dans le plan de la section (t le long de
 * la normale à gauche, z), chaque triangle orienté d'après son aire signée. Le repère (gauche,
 * haut, axe) est direct : un triangle trigonométrique dans ce plan regarde vers l'avant de
 * l'axe, ce que veut la dernière extrémité ; la première veut l'inverse.
 *
 * @param builder - Surface.
 * @param ring - Anneau.
 * @param first - Indice de son premier sommet.
 * @param frame - Repère du loft et extrémité (`start` pour la première).
 */
function addCap(
  builder: SurfaceBuilder,
  ring: readonly number[],
  first: number,
  frame: ILoftFrame & { readonly start: boolean },
): void {
  const count = ring.length / 3;
  const plane = Array.from({ length: count }, (_, i) => [
    (numberAt(ring, 3 * i) - frame.origin.x) * frame.left.x +
      (numberAt(ring, 3 * i + 1) - frame.origin.y) * frame.left.y,
    numberAt(ring, 3 * i + 2),
  ]).flat();
  const triangles = earcut(plane);
  for (let corner = 0; corner < triangles.length; corner += 3) {
    const ids = [
      numberAt(triangles, corner),
      numberAt(triangles, corner + 1),
      numberAt(triangles, corner + 2),
    ];
    const [a, b, c] = ids as [number, number, number];
    const area =
      (numberAt(plane, 2 * b) - numberAt(plane, 2 * a)) *
        (numberAt(plane, 2 * c + 1) - numberAt(plane, 2 * a + 1)) -
      (numberAt(plane, 2 * c) - numberAt(plane, 2 * a)) *
        (numberAt(plane, 2 * b + 1) - numberAt(plane, 2 * a + 1));
    if (area > 0 === frame.start) ids.reverse();
    builder.addTriangle(
      1,
      ids.map((id) => first + id) as [number, number, number],
      ids.flatMap((id) => [numberAt(plane, 2 * id), numberAt(plane, 2 * id + 1)]),
    );
  }
}

/**
 * Maille un loft : sections préparées, interpolées à chaque station de l'axe et ajustées à la
 * largeur du contour (D-041), anneaux reliés, extrémités fermées. Zones : flanc (`SIDE`) et
 * extrémités (`CAP`).
 *
 * @param part - Pièce (contour valide).
 * @param volume - Loft.
 * @param options - Réglages du maillage.
 * @returns Le maillage, dans le repère local de la pièce.
 * @throws {@link ShapeError} `INVALID_VOLUME` si une section est plate ou si le loft sort du
 * contour (`LOFT_OUTSIDE_CONTOUR`), le problème dans `details.issues`.
 * @internal
 */
export function loftMesh(
  part: Pick<IPart, "contour">,
  volume: ILoftVolume,
  options: IResolvedMeshOptions,
): IMeshData {
  const sections = requireLoftSections(volume, options);
  const { rings, stations } = loftRings(part, volume, sections, options);
  const frame = loftFrame(volume);
  const builder = new SurfaceBuilder();
  for (const ring of rings) {
    for (let index = 0; index < ring.length; index += 3) {
      builder.addVertex(
        numberAt(ring, index),
        numberAt(ring, index + 1),
        numberAt(ring, index + 2),
      );
    }
  }
  addLateral(
    builder,
    rings,
    stations.map((position) => position * frame.length),
  );
  const count = options.sectionSamples;
  addCap(builder, itemAt(rings, 0), 0, { ...frame, start: true });
  addCap(builder, itemAt(rings, rings.length - 1), (rings.length - 1) * count, {
    ...frame,
    start: false,
  });
  return builder.build({
    groups: [{ kind: ESurfaceZone.SIDE }, { kind: ESurfaceZone.CAP }],
    creaseAngle: options.creaseAngle,
  });
}
