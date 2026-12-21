import { itemAt, numberAt } from "../../assert";
import type { IPart } from "../../document";
import { ESurfaceZone } from "../../material";
import type { ISurfacePattern } from "../../material";
import { type IMeshData } from "../../mesh-data";
import { contourLoops } from "../../mesh-field";
import { edgeLength, insertIsoline, refineMesh, triangulateLoops } from "../../mesh-triangulate";
import type { IExtrusionVolume } from "../../volume";
import { creaseSettler } from "../crease-settler";
import { addFaces, addWalls, type IExtrusionState } from "../extrusion-surface";
import { createHeightField, type IHeightSample } from "../height-field";
import { seedInteriorLattice } from "../interior-lattice";
import type { ISurfaceGroup } from "../mesh-emitter";
import { insertBandLines, patternBands } from "../pattern-bands";
import { PatternZones } from "../pattern-zones";
import { insertProfileRows } from "../profile-rows";
import type { IResolvedMeshOptions } from "../resolved-options";
import { SurfaceBuilder } from "../surface-builder";

/** Pas du réseau intérieur, en part de la plus longue arête. */
const LATTICE_SHARE = 0.8;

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
 * Zones d'une extrusion : faces, flancs, puis une zone de profil par traitement (les zones des
 * motifs viennent après).
 *
 * @param volume - Extrusion.
 * @returns Les zones.
 */
function extrusionGroups(volume: IExtrusionVolume): ISurfaceGroup[] {
  return [
    { kind: ESurfaceZone.TOP },
    { kind: ESurfaceZone.BOTTOM },
    { kind: ESurfaceZone.SIDE },
    ...volume.edges.map(({ id }) => ({ kind: ESurfaceZone.PROFILE, treatmentId: id })),
  ];
}

/**
 * Vrai si deux listes d'appartenance aux bandes sont égales.
 *
 * @param first - Première liste.
 * @param second - Seconde liste.
 * @returns `true` si les deux triangles sont dans les mêmes bandes.
 */
function sameBands(first: readonly boolean[], second: readonly boolean[]): boolean {
  return first.every((member, index) => member === second[index]);
}

/**
 * Triangule le plan d'une extrusion : triangulation de Delaunay contrainte du contour (earcut,
 * puis basculements de Lawson), réseau régulier à l'intérieur, arêtes trop longues coupées,
 * rangées des profils le long des bords traités, ruptures de pente en lignes d'arêtes, et
 * bords des bandes de motifs en lignes d'arêtes, et raffinement à la tolérance là où il manque
 * encore.
 *
 * @param part - Pièce (contour valide et plages de bord).
 * @param volume - Extrusion.
 * @param options - Réglages du maillage.
 * @param patterns - Motifs de surface.
 * @returns La triangulation et ses hauteurs.
 */
function triangulateExtrusion(
  part: Pick<IPart, "contour" | "edgeRanges">,
  volume: IExtrusionVolume,
  options: IResolvedMeshOptions,
  patterns: readonly ISurfacePattern[],
): IExtrusionState {
  const loops = contourLoops(part.contour, options.tolerance);
  const { mesh, loopStarts } = triangulateLoops(loops, options.maxVertices);
  const field = createHeightField(part, volume, options);
  const samples: IHeightSample[] = [];
  const sampleOf = (vertex: number): IHeightSample =>
    (samples[vertex] ??= field.sample(numberAt(mesh.xs, vertex), numberAt(mesh.ys, vertex)));
  const bands = patternBands(part, patterns, options);
  const state: IExtrusionState = { mesh, loopStarts, sampleOf, field, bands };
  // Pas du réseau un peu plus court que la plus longue arête : les triangles entre le réseau
  // et le pourtour restent en deçà, et la passe suivante ne coupe que le pourtour.
  seedInteriorLattice(mesh, loops, LATTICE_SHARE * options.maxEdgeLength);
  refineMesh(mesh, splitRule(state, options, false));
  insertProfileRows(mesh, loopStarts, field.treatments, options.tolerance);
  for (const { field: distance, level } of field.creases) {
    insertIsoline(mesh, distance, level, options.tolerance);
  }
  insertBandLines(mesh, bands, options.tolerance);
  refineMesh(mesh, splitRule(state, options, true), creaseSettler(mesh, field.creases));
  return state;
}

/**
 * Maille une extrusion : faces aux hauteurs du champ sur la triangulation du plan, flancs
 * verticaux. Les arêtes des ruptures de pente restent vives ; ailleurs les normales sont
 * lissées en deçà de l'angle d'arête vive (les bords des bandes de motifs ne sont pas des
 * ruptures : une surface courbe reste lisse à travers eux). Les bandes des motifs forment
 * des zones `PATTERN`, aux coordonnées de texture prises le long du bord.
 *
 * @param part - Pièce (contour valide et plages de bord).
 * @param volume - Extrusion.
 * @param options - Réglages du maillage.
 * @param patterns - Motifs de surface (aucun par défaut).
 * @returns Le maillage, dans le repère local de la pièce.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le maillage dépasse le nombre maximal de
 * sommets.
 * @internal
 */
export function extrusionMesh(
  part: Pick<IPart, "contour" | "edgeRanges">,
  volume: IExtrusionVolume,
  options: IResolvedMeshOptions,
  patterns: readonly ISurfacePattern[] = [],
): IMeshData {
  const state = triangulateExtrusion(part, volume, options, patterns);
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
  const groups = extrusionGroups(volume);
  const zones = new PatternZones(state.bands, groups.length, options.tolerance);
  const memberships = zones.memberships(mesh);
  addFaces(state, builder, {
    profiles: new Map(volume.edges.map(({ id }, index) => [id, 3 + index])),
    patterns: zones,
    memberships,
  });
  const boundary = addWalls(state, builder, zones);
  return builder.build({
    groups: [...groups, ...zones.groups],
    creaseAngle: options.creaseAngle,
    // Les ruptures de pente (arêtes contraintes hors pourtour) restent vives, pas les bords
    // des bandes de motifs (arêtes entre deux triangles de bandes différentes).
    hard: (a, b) => {
      const [p, q] = [a % count, b % count];
      if (!mesh.isConstrained(p, q) || boundary.has(p * count + q) || boundary.has(q * count + p))
        return false;
      return sameBands(
        itemAt(memberships, mesh.requireOwner(p, q)),
        itemAt(memberships, mesh.requireOwner(q, p)),
      );
    },
  });
}
