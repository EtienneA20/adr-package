import { numberAt, valueOf } from "../../assert";
import type { IPart } from "../../document";
import { EMeshGroupKind, type IMeshData } from "../../mesh-data";
import { contourLoops } from "../../mesh-field";
import {
  edgeLength,
  insertIsoline,
  refineMesh,
  triangulateLoops,
  type TriangleMesh,
} from "../../mesh-triangulate";
import type { IExtrusionVolume } from "../../volume";
import { createHeightField, type IHeightField, type IHeightSample } from "../height-field";
import { seedInteriorLattice } from "../interior-lattice";
import type { ISurfaceGroup } from "../mesh-emitter";
import { insertProfileRows } from "../profile-rows";
import type { IResolvedMeshOptions } from "../resolved-options";
import { SurfaceBuilder } from "../surface-builder";

/** Pas du réseau intérieur, en part de la plus longue arête. */
const LATTICE_SHARE = 0.8;

/** Triangulation du contour et hauteurs de ses sommets. */
interface IExtrusionState {
  /** Triangulation du contour. */
  readonly mesh: TriangleMesh;
  /** Premier sommet de chaque boucle. */
  readonly loopStarts: readonly number[];
  /** Hauteurs d'un sommet (calculées une fois). */
  readonly sampleOf: (vertex: number) => IHeightSample;
  /** Champ de hauteurs. */
  readonly field: IHeightField;
}

/**
 * Règle de raffinement : une arête est coupée si elle dépasse la plus longue arête, ou si elle
 * dépasse la plus courte arête de profil et que son milieu s'écarte de plus de la tolérance de
 * la face qu'elle porte (une face courbe est ainsi suivie à la tolérance près, une face plane
 * ou une pente régulière reste en grands triangles).
 *
 * @param state - Triangulation et hauteurs.
 * @param options - Réglages.
 * @param profiles - Suivre aussi les faces (sinon, seule la plus longue arête compte).
 * @returns Le prédicat de coupe.
 */
function splitRule(
  state: IExtrusionState,
  options: IResolvedMeshOptions,
  profiles: boolean,
): (a: number, b: number) => boolean {
  const { mesh, sampleOf, field } = state;
  return (a, b) => {
    const length = edgeLength(mesh, a, b);
    if (length > options.maxEdgeLength) return true;
    if (!profiles || length <= options.profileEdgeLength) return false;
    const middle = field.sample(
      (numberAt(mesh.xs, a) + numberAt(mesh.xs, b)) / 2,
      (numberAt(mesh.ys, a) + numberAt(mesh.ys, b)) / 2,
    );
    const [first, second] = [sampleOf(a), sampleOf(b)];
    if (Math.min(first.clearance, second.clearance) > length / 2) return false;
    return (
      Math.abs(middle.top - (first.top + second.top) / 2) > options.tolerance ||
      Math.abs(middle.bottom - (first.bottom + second.bottom) / 2) > options.tolerance
    );
  };
}

/**
 * Zones d'une extrusion : faces, flancs, puis une zone de profil par traitement.
 *
 * @param volume - Extrusion.
 * @returns Les zones.
 */
function extrusionGroups(volume: IExtrusionVolume): ISurfaceGroup[] {
  return [
    { kind: EMeshGroupKind.TOP },
    { kind: EMeshGroupKind.BOTTOM },
    { kind: EMeshGroupKind.SIDE },
    ...volume.edges.map(({ id }) => ({ kind: EMeshGroupKind.PROFILE, treatmentId: id })),
  ];
}

/**
 * Traitement d'un triangle sur une face : celui du sommet le plus creusé, ou `undefined` si
 * aucun sommet n'est creusé. Les ruptures de pente étant des arêtes du maillage, aucun
 * triangle ne chevauche la limite d'un profil qui en a une.
 *
 * @param samples - Hauteurs des trois sommets.
 * @param face - Face.
 * @returns L'identifiant du traitement.
 */
function deepestTreatment(
  samples: readonly IHeightSample[],
  face: "top" | "bottom",
): string | undefined {
  const depthKey = face === "top" ? "topDepth" : "bottomDepth";
  let deepest: IHeightSample | undefined;
  for (const sample of samples) {
    if (sample[depthKey] > (deepest?.[depthKey] ?? 0)) deepest = sample;
  }
  return deepest?.[face === "top" ? "topTreatment" : "bottomTreatment"];
}

/**
 * Ajoute les deux faces : chaque triangle du contour, en haut tel quel et en bas retourné,
 * rangé dans la zone du profil qui le creuse, ou dans la zone de la face.
 *
 * @param state - Triangulation et hauteurs.
 * @param builder - Surface en construction (sommets 0..n−1 en haut, n..2n−1 en bas).
 * @param profileGroup - Zone de chaque traitement.
 */
function addFaces(
  state: IExtrusionState,
  builder: SurfaceBuilder,
  profileGroup: ReadonlyMap<string, number>,
): void {
  const { mesh, sampleOf } = state;
  const count = mesh.xs.length;
  const groupOf = (treatment: string | undefined, face: number): number =>
    treatment === undefined ? face : valueOf(profileGroup, treatment);
  for (let triangle = 0; triangle < mesh.triangleCount; triangle++) {
    const [a, b, c] = mesh.vertices(triangle);
    const samples = [sampleOf(a), sampleOf(b), sampleOf(c)];
    const [ax, ay, bx, by, cx, cy] = [
      numberAt(mesh.xs, a),
      numberAt(mesh.ys, a),
      numberAt(mesh.xs, b),
      numberAt(mesh.ys, b),
      numberAt(mesh.xs, c),
      numberAt(mesh.ys, c),
    ];
    builder.addTriangle(
      groupOf(deepestTreatment(samples, "top"), 0),
      [a, b, c],
      [ax, ay, bx, by, cx, cy],
    );
    builder.addTriangle(
      groupOf(deepestTreatment(samples, "bottom"), 1),
      [c + count, b + count, a + count],
      [cx, cy, bx, by, ax, ay],
    );
  }
}

/**
 * Ajoute les flancs : un quadrilatère par arête du pourtour, entre les deux faces, parcouru
 * matière à gauche pour que les triangles regardent vers l'extérieur. Coordonnées de texture :
 * abscisse curviligne le long de la boucle et altitude (la couture, en fin de boucle, duplique
 * les sommets de départ).
 *
 * @param state - Triangulation et hauteurs.
 * @param builder - Surface en construction.
 * @returns Les arêtes du pourtour (clés orientées `a · n + b`).
 */
function addWalls(state: IExtrusionState, builder: SurfaceBuilder): Set<number> {
  const { mesh, loopStarts, sampleOf } = state;
  const count = mesh.xs.length;
  const boundary = new Set<number>();
  for (const start of loopStarts) {
    let vertex = start;
    let u = 0;
    do {
      const next = mesh.nextOnBoundary(vertex);
      const length = edgeLength(mesh, vertex, next);
      boundary.add(vertex * count + next);
      const [from, to] = [sampleOf(vertex), sampleOf(next)];
      builder.addTriangle(
        2,
        [vertex, vertex + count, next + count],
        [u, from.top, u, from.bottom, u + length, to.bottom],
      );
      builder.addTriangle(
        2,
        [vertex, next + count, next],
        [u, from.top, u + length, to.bottom, u + length, to.top],
      );
      u += length;
      vertex = next;
    } while (vertex !== start);
  }
  return boundary;
}

/**
 * Triangule le plan d'une extrusion : triangulation de Delaunay contrainte du contour (earcut,
 * puis basculements de Lawson), réseau régulier à l'intérieur, arêtes trop longues coupées,
 * rangées des profils le long des bords traités, ruptures de pente en lignes d'arêtes, et
 * raffinement à la tolérance là où il manque encore.
 *
 * @param part - Pièce (contour valide et plages de bord).
 * @param volume - Extrusion.
 * @param options - Réglages du maillage.
 * @returns La triangulation et ses hauteurs.
 */
function triangulateExtrusion(
  part: Pick<IPart, "contour" | "edgeRanges">,
  volume: IExtrusionVolume,
  options: IResolvedMeshOptions,
): IExtrusionState {
  const loops = contourLoops(part.contour, options.tolerance);
  const { mesh, loopStarts } = triangulateLoops(loops, options.maxVertices);
  const field = createHeightField(part, volume, options);
  const samples: IHeightSample[] = [];
  const sampleOf = (vertex: number): IHeightSample =>
    (samples[vertex] ??= field.sample(numberAt(mesh.xs, vertex), numberAt(mesh.ys, vertex)));
  const state: IExtrusionState = { mesh, loopStarts, sampleOf, field };
  // Pas du réseau un peu plus court que la plus longue arête : les triangles entre le réseau
  // et le pourtour restent en deçà, et la passe suivante ne coupe que le pourtour.
  seedInteriorLattice(mesh, loops, LATTICE_SHARE * options.maxEdgeLength);
  refineMesh(mesh, splitRule(state, options, false));
  insertProfileRows(mesh, loopStarts, field.treatments, options.tolerance);
  for (const { field: distance, level } of field.creases) {
    insertIsoline(mesh, distance, level, options.tolerance);
  }
  refineMesh(mesh, splitRule(state, options, true));
  return state;
}

/**
 * Maille une extrusion : faces aux hauteurs du champ sur la triangulation du plan, flancs
 * verticaux. Les arêtes des ruptures de pente restent vives ; ailleurs les normales sont
 * lissées en deçà de l'angle d'arête vive.
 *
 * @param part - Pièce (contour valide et plages de bord).
 * @param volume - Extrusion.
 * @param options - Réglages du maillage.
 * @returns Le maillage, dans le repère local de la pièce.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le maillage dépasse le nombre maximal de
 * sommets.
 * @internal
 */
export function extrusionMesh(
  part: Pick<IPart, "contour" | "edgeRanges">,
  volume: IExtrusionVolume,
  options: IResolvedMeshOptions,
): IMeshData {
  const state = triangulateExtrusion(part, volume, options);
  const { mesh, sampleOf } = state;
  const builder = new SurfaceBuilder();
  const count = mesh.xs.length;
  for (const face of ["top", "bottom"] as const) {
    for (let vertex = 0; vertex < count; vertex++) {
      builder.addVertex(
        numberAt(mesh.xs, vertex),
        numberAt(mesh.ys, vertex),
        sampleOf(vertex)[face],
      );
    }
  }
  addFaces(state, builder, new Map(volume.edges.map(({ id }, index) => [id, 3 + index])));
  const boundary = addWalls(state, builder);
  return builder.build({
    groups: extrusionGroups(volume),
    creaseAngle: options.creaseAngle,
    // Les ruptures de pente (arêtes contraintes hors pourtour) restent vives.
    hard: (a, b) => {
      const [p, q] = [a % count, b % count];
      return (
        mesh.isConstrained(p, q) && !boundary.has(p * count + q) && !boundary.has(q * count + p)
      );
    },
  });
}
