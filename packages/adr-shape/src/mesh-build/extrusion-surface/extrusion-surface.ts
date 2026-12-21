import { itemAt, numberAt, valueOf } from "../../assert";
import { ESurfaceZone } from "../../material";
import { edgeLength, type TriangleMesh } from "../../mesh-triangulate";
import type { IHeightField, IHeightSample } from "../height-field";
import type { IPatternBand } from "../pattern-bands";
import type { IPatternHit, PatternZones } from "../pattern-zones";
import type { SurfaceBuilder } from "../surface-builder";

/**
 * Triangulation d'une extrusion et hauteurs de ses sommets.
 *
 * @internal
 */
export interface IExtrusionState {
  /** Triangulation du contour. */
  readonly mesh: TriangleMesh;
  /** Premier sommet de chaque boucle. */
  readonly loopStarts: readonly number[];
  /** Hauteurs d'un sommet (calculées une fois). */
  readonly sampleOf: (vertex: number) => IHeightSample;
  /** Champ de hauteurs. */
  readonly field: IHeightField;
  /** Bandes des motifs de surface, bordées d'arêtes dans la triangulation. */
  readonly bands: readonly IPatternBand[];
}

/**
 * Zones de la plaque utiles à l'émission des triangles.
 *
 * @internal
 */
export interface IExtrusionZones {
  /** Groupe de chaque traitement de bord (`PROFILE`). */
  readonly profiles: ReadonlyMap<string, number>;
  /** Groupes des motifs. */
  readonly patterns: PatternZones;
  /** Bandes qui contiennent chaque triangle du plan. */
  readonly memberships: readonly (readonly boolean[])[];
}

/** Indices des zones de base de la plaque, dans l'ordre de leurs groupes. */
const FACE_GROUP = { top: 0, bottom: 1 } as const;

/** Profondeur (mm) en deçà de laquelle un sommet est sur la face intacte. */
const ON_FACE = 1e-6;

/** Indice du groupe des flancs. */
const SIDE_GROUP = 2;

/** Clés d'un échantillon pour chaque face. */
const FACE_KEYS = {
  top: { depth: "topDepth", treatment: "topTreatment" },
  bottom: { depth: "bottomDepth", treatment: "bottomTreatment" },
} as const;

/**
 * Traitement d'un triangle sur une face, ou `undefined` si aucun ne le creuse : celui du
 * sommet le plus creusé quand les trois le sont. Quand un sommet au moins est intact, le
 * triangle touche la limite du profil : le centre décide, car un sommet posé sur la limite a
 * une profondeur nulle à l'arrondi près et rangerait dans le profil un triangle de la face
 * (bord de zone en dents de scie).
 *
 * @param samples - Hauteurs des trois sommets.
 * @param face - Face.
 * @param center - Hauteurs au centre du triangle, calculées au besoin.
 * @returns L'identifiant du traitement.
 */
function deepestTreatment(
  samples: readonly IHeightSample[],
  face: "top" | "bottom",
  center: () => IHeightSample,
): string | undefined {
  const { depth, treatment } = FACE_KEYS[face];
  const depths = samples.map((sample) => sample[depth]);
  const greatest = Math.max(...depths);
  if (greatest === 0) return undefined;
  if (Math.min(...depths) <= ON_FACE) return center()[treatment];
  return itemAt(samples, depths.indexOf(greatest))[treatment];
}

/**
 * Ajoute un triangle de face dans sa zone : profil qui le creuse, sinon motif qui le
 * recouvre (coordonnées de texture le long du bord), sinon la face (coordonnées x, y).
 *
 * @param builder - Surface en construction.
 * @param zones - Zones de la plaque.
 * @param triangle - Triangle à émettre : face, sommets, coins (x, y), triangle du plan.
 * @param treatment - Traitement qui creuse le triangle, s'il y en a un.
 */
function addFaceTriangle(
  builder: SurfaceBuilder,
  zones: IExtrusionZones,
  triangle: {
    readonly face: "top" | "bottom";
    readonly vertices: readonly [number, number, number];
    readonly points: readonly number[];
    readonly plan: number;
  },
  treatment: string | undefined,
): void {
  const { face, vertices, points, plan } = triangle;
  if (treatment !== undefined) {
    builder.addTriangle(valueOf(zones.profiles, treatment), vertices, points);
    return;
  }
  const zone = face === "top" ? ESurfaceZone.TOP : ESurfaceZone.BOTTOM;
  const hit = zones.patterns.face(zone, itemAt(zones.memberships, plan), points);
  if (hit === undefined) builder.addTriangle(FACE_GROUP[face], vertices, points);
  else builder.addTriangle(hit.group, vertices, hit.coordinates.flat());
}

/**
 * Ajoute les deux faces : chaque triangle du contour, en haut tel quel et en bas retourné,
 * rangé dans la zone du profil qui le creuse, du motif qui le recouvre, ou de la face.
 *
 * @param state - Triangulation et hauteurs.
 * @param builder - Surface en construction (sommets 0..n−1 en haut, n..2n−1 en bas).
 * @param zones - Zones de la plaque.
 * @internal
 */
export function addFaces(
  state: IExtrusionState,
  builder: SurfaceBuilder,
  zones: IExtrusionZones,
): void {
  const { mesh, sampleOf, field } = state;
  const count = mesh.xs.length;
  for (let plan = 0; plan < mesh.triangleCount; plan++) {
    const [a, b, c] = mesh.vertices(plan);
    const samples = [sampleOf(a), sampleOf(b), sampleOf(c)];
    const [ax, ay, bx, by, cx, cy] = [
      numberAt(mesh.xs, a),
      numberAt(mesh.ys, a),
      numberAt(mesh.xs, b),
      numberAt(mesh.ys, b),
      numberAt(mesh.xs, c),
      numberAt(mesh.ys, c),
    ];
    const center = (): IHeightSample => field.sample((ax + bx + cx) / 3, (ay + by + cy) / 3);
    addFaceTriangle(
      builder,
      zones,
      { face: "top", vertices: [a, b, c], points: [ax, ay, bx, by, cx, cy], plan },
      deepestTreatment(samples, "top", center),
    );
    addFaceTriangle(
      builder,
      zones,
      {
        face: "bottom",
        vertices: [c + count, b + count, a + count],
        points: [cx, cy, bx, by, ax, ay],
        plan,
      },
      deepestTreatment(samples, "bottom", center),
    );
  }
}

/**
 * Abscisses de texture des deux extrémités d'un flanc : le long des plages du motif qui le
 * recouvre, sinon le long de la boucle du pourtour.
 *
 * @param hit - Motif qui recouvre le flanc, s'il y en a un.
 * @param u - Abscisse du début du flanc le long de la boucle (mm).
 * @param length - Longueur du flanc (mm).
 * @returns Les abscisses du début et de la fin.
 */
function wallSpan(hit: IPatternHit | undefined, u: number, length: number): [number, number] {
  if (hit === undefined) return [u, u + length];
  return [itemAt(hit.coordinates, 0)[0], itemAt(hit.coordinates, 1)[0]];
}

/**
 * Ajoute les flancs : un quadrilatère par arête du pourtour, entre les deux faces, parcouru
 * matière à gauche pour que les triangles regardent vers l'extérieur. Coordonnées de texture :
 * abscisse curviligne le long de la boucle et altitude (la couture, en fin de boucle, duplique
 * les sommets de départ) ; sur le bord d'un motif, abscisse le long de ses plages.
 *
 * @param state - Triangulation et hauteurs.
 * @param builder - Surface en construction.
 * @param patterns - Groupes des motifs.
 * @returns Les arêtes du pourtour (clés orientées `a · n + b`).
 * @internal
 */
export function addWalls(
  state: IExtrusionState,
  builder: SurfaceBuilder,
  patterns: PatternZones,
): Set<number> {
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
      const hit = patterns.wall([
        numberAt(mesh.xs, vertex),
        numberAt(mesh.ys, vertex),
        numberAt(mesh.xs, next),
        numberAt(mesh.ys, next),
      ]);
      const [u0, u1] = wallSpan(hit, u, length);
      const group = hit?.group ?? SIDE_GROUP;
      builder.addTriangle(
        group,
        [vertex, vertex + count, next + count],
        [u0, from.top, u0, from.bottom, u1, to.bottom],
      );
      builder.addTriangle(
        group,
        [vertex, next + count, next],
        [u0, from.top, u1, to.bottom, u1, to.top],
      );
      u += length;
      vertex = next;
    } while (vertex !== start);
  }
  return boundary;
}
