import fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath, createRectanglePath } from "../../create";
import { createPart, type IPart } from "../../document";
import { createSurfacePattern, ESurfaceZone, type ISurfacePattern } from "../../material";
import { analyzeMesh, EMeshGroupKind, type IMeshData, type IMeshGroup } from "../../mesh-data";
import { samplePath } from "../../path";
import { vec2 } from "../../vector";
import {
  createExtrusion,
  createLoft,
  EEdgeFace,
  EEdgeProfileKind,
  ESectionInterpolation,
  type IEdgeTreatment,
} from "../../volume";
import { meshPart } from "../mesh-part";

/** Rectangle de 60 × 40 mm, ancres o0 (0, 0) à o3 (0, 40). */
const OUTER = createPolylinePath([vec2(0, 0), vec2(60, 0), vec2(60, 40), vec2(0, 40)], {
  createId: (() => {
    let next = 0;
    return () => `o${String(next++)}`;
  })(),
});

/** Plage « bas » sur le côté y = 0 (poignées nulles : x = 9,375 à 50,625). */
const BOTTOM_RANGE = {
  name: "bas",
  start: { anchorId: "o0", t: 0.25 },
  end: { anchorId: "o0", t: 0.75 },
};

/** Abscisses des extrémités de la plage « bas ». */
const [RANGE_START, RANGE_END] = [BOTTOM_RANGE.start, BOTTOM_RANGE.end].map(
  (location) => samplePath(OUTER, location).point.x,
) as [number, number];

/**
 * Motif de test.
 *
 * @param options - Zones, largeur, plages et identifiant.
 * @returns Le motif.
 */
function pattern(options: {
  readonly zones: readonly (typeof ESurfaceZone)[keyof typeof ESurfaceZone][];
  readonly width?: number;
  readonly edgeRanges?: readonly string[];
  readonly id?: string;
}): ISurfacePattern {
  return createSurfacePattern({
    id: options.id ?? "stries",
    zones: options.zones.filter(
      (
        zone,
      ): zone is typeof ESurfaceZone.TOP | typeof ESurfaceZone.BOTTOM | typeof ESurfaceZone.SIDE =>
        zone === ESurfaceZone.TOP || zone === ESurfaceZone.BOTTOM || zone === ESurfaceZone.SIDE,
    ),
    width: options.width ?? 5,
    step: 2,
    normalMap: "stries.png",
    ...(options.edgeRanges ? { edgeRanges: options.edgeRanges } : {}),
  });
}

/**
 * Plaque de 4 mm avec des motifs.
 *
 * @param patterns - Motifs.
 * @param edges - Traitements de bord.
 * @returns La pièce.
 */
function plate(patterns: readonly ISurfacePattern[], edges: readonly IEdgeTreatment[] = []): IPart {
  return createPart(createContour(OUTER), {
    edgeRanges: [BOTTOM_RANGE],
    volume: createExtrusion(4, edges),
    appearance: { zoneMaterials: {}, patterns },
  });
}

/** Sommets d'un groupe : position et coordonnées de texture, par triangle. */
interface ICorner {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly u: number;
  readonly v: number;
  /** Normale arrondie, en texte. */
  readonly normal: string;
}

/**
 * Coins des triangles d'un groupe.
 *
 * @param mesh - Maillage.
 * @param group - Groupe.
 * @returns Les coins, trois par triangle.
 */
function corners(mesh: IMeshData, group: IMeshGroup): ICorner[] {
  return Array.from(mesh.indices.subarray(group.start, group.start + group.count), (index) => ({
    x: mesh.positions[3 * index] ?? Number.NaN,
    y: mesh.positions[3 * index + 1] ?? Number.NaN,
    z: mesh.positions[3 * index + 2] ?? Number.NaN,
    u: mesh.uvs[2 * index] ?? Number.NaN,
    v: mesh.uvs[2 * index + 1] ?? Number.NaN,
    normal: [0, 1, 2].map((axis) => (mesh.normals[3 * index + axis] ?? 0).toFixed(5)).join(","),
  }));
}

/**
 * Aire des triangles d'un groupe.
 *
 * @param mesh - Maillage.
 * @param group - Groupe.
 * @returns L'aire (mm²).
 */
function groupArea(mesh: IMeshData, group: IMeshGroup): number {
  const points = corners(mesh, group);
  let area = 0;
  for (let index = 0; index < points.length; index += 3) {
    const [a, b, c] = [points[index], points[index + 1], points[index + 2]] as [
      ICorner,
      ICorner,
      ICorner,
    ];
    const [ux, uy, uz] = [b.x - a.x, b.y - a.y, b.z - a.z];
    const [vx, vy, vz] = [c.x - a.x, c.y - a.y, c.z - a.z];
    area += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
  }
  return area;
}

/**
 * Groupes `PATTERN` d'un maillage.
 *
 * @param mesh - Maillage.
 * @returns Les groupes.
 */
function patternGroups(mesh: IMeshData): IMeshGroup[] {
  return mesh.groups.filter(({ kind }) => kind === EMeshGroupKind.PATTERN);
}

describe("motifs de surface d'une plaque", () => {
  it("forme une bande exacte sur la face et le flanc de la plage, aux coordonnées le long du bord", () => {
    const mesh = meshPart(
      plate([pattern({ zones: [ESurfaceZone.TOP, ESurfaceZone.SIDE], edgeRanges: ["bas"] })]),
    );
    const report = analyzeMesh(mesh, 1e-6);
    expect(report.watertight).toBe(true);
    expect(report.volume).toBeCloseTo(9600, 6);
    const [top, side] = patternGroups(mesh);
    expect(top).toMatchObject({ patternId: "stries", coveredZone: ESurfaceZone.TOP });
    expect(side).toMatchObject({ patternId: "stries", coveredZone: ESurfaceZone.SIDE });
    if (!top || !side) throw new Error("groupes absents");
    const length = RANGE_END - RANGE_START;
    // Les coins où la limite rencontre une coupe d'extrémité sont tranchés par une corde.
    expect(groupArea(mesh, top)).toBeCloseTo(length * 5, 0);
    expect(groupArea(mesh, side)).toBeCloseTo(length * 4, 6);
    // Abscisse bornée à la plage : un coin qui déborde (de moins de la tolérance, 0,1 mm)
    // garde l'abscisse de l'extrémité.
    for (const corner of corners(mesh, top)) {
      expect(corner.z).toBeCloseTo(2, 6);
      expect(Math.abs(corner.u - (corner.x - RANGE_START))).toBeLessThanOrEqual(0.1);
      expect(Math.abs(corner.v - corner.y)).toBeLessThanOrEqual(0.01);
    }
    for (const corner of corners(mesh, side)) {
      expect(corner.y).toBeCloseTo(0, 6);
      expect(Math.abs(corner.u - (corner.x - RANGE_START))).toBeLessThanOrEqual(0.1);
      expect(corner.v).toBeCloseTo(corner.z, 6);
    }
  });

  it("couvre tout le pourtour sans plage nommée, sans étirer la texture à la couture", () => {
    const mesh = meshPart(plate([pattern({ zones: [ESurfaceZone.BOTTOM], width: 3 })]));
    const [bottom] = patternGroups(mesh);
    expect(bottom?.coveredZone).toBe(ESurfaceZone.BOTTOM);
    if (!bottom) throw new Error("groupe absent");
    // Les coins vifs de la limite (à 3 mm des deux côtés) sont coupés par une corde.
    expect(Math.abs(groupArea(mesh, bottom) - (2400 - 54 * 34))).toBeLessThan(2);
    const points = corners(mesh, bottom);
    for (let index = 0; index < points.length; index += 3) {
      const us = [points[index], points[index + 1], points[index + 2]].map(
        (corner) => corner?.u ?? 0,
      );
      expect(Math.max(...us) - Math.min(...us)).toBeLessThan(10);
      expect(points[index]?.z).toBeCloseTo(-2, 6);
    }
  });

  it("laisse les zones profilées au traitement et donne le triangle au premier motif", () => {
    const rounded: IEdgeTreatment = {
      id: "arrondi",
      edgeRanges: ["bas"],
      faces: EEdgeFace.TOP,
      profile: { kind: EEdgeProfileKind.ROUNDED, radius: 2 },
    };
    const mesh = meshPart(
      plate(
        [
          pattern({ zones: [ESurfaceZone.TOP], edgeRanges: ["bas"], id: "premier" }),
          pattern({ zones: [ESurfaceZone.TOP], edgeRanges: ["bas"], id: "second" }),
        ],
        [rounded],
      ),
    );
    const [first, ...others] = patternGroups(mesh);
    expect(others).toEqual([]);
    expect(first?.patternId).toBe("premier");
    if (!first) throw new Error("groupe absent");
    for (const corner of corners(mesh, first)) {
      expect(corner.y).toBeGreaterThanOrEqual(2 - 1e-6);
      expect(corner.z).toBeCloseTo(2, 6);
    }
  });

  it("garde lisse une surface profilée traversée par le bord d'une bande", () => {
    const rounded: IEdgeTreatment = {
      id: "arrondi",
      edgeRanges: ["bas"],
      faces: EEdgeFace.TOP,
      profile: { kind: EEdgeProfileKind.ROUNDED, radius: 4 },
    };
    const mesh = meshPart(
      plate([pattern({ zones: [ESurfaceZone.TOP], width: 2, edgeRanges: ["bas"] })], [rounded]),
    );
    const profile = mesh.groups.find(({ kind }) => kind === EMeshGroupKind.PROFILE);
    if (!profile) throw new Error("profil absent");
    const onLine = corners(mesh, profile).filter(
      (corner) => Math.abs(corner.y - 2) < 1e-6 && corner.x > 15 && corner.x < 45,
    );
    expect(onLine.length).toBeGreaterThan(0);
    // Une arête vive dupliquerait les sommets de la ligne, avec des normales différentes.
    const normals = new Map<string, Set<string>>();
    for (const corner of onLine) {
      const key = `${corner.x.toFixed(5)}:${corner.z.toFixed(5)}`;
      normals.set(key, (normals.get(key) ?? new Set()).add(corner.normal));
    }
    expect([...normals.values()].every((set) => set.size === 1)).toBe(true);
  });

  it("ignore les motifs d'une pièce sans plaque déclarée ou d'un loft", () => {
    const patterns = [pattern({ zones: [ESurfaceZone.TOP] })];
    const bare = createPart(createContour(OUTER), {
      appearance: { zoneMaterials: {}, patterns },
    });
    expect(patternGroups(meshPart(bare))).toEqual([]);
    const section = createRectanglePath(vec2(-5, 0), 10, 8);
    const loft = createPart(createContour(OUTER), {
      volume: createLoft(
        { from: vec2(5, 20), to: vec2(55, 20) },
        [
          { position: 0, path: section },
          { position: 1, path: section },
        ],
        ESectionInterpolation.LINEAR,
      ),
      appearance: { zoneMaterials: {}, patterns },
    });
    expect(patternGroups(meshPart(loft))).toEqual([]);
  });

  it("reste étanche quelle que soit la bande demandée", () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.3, max: 15, noNaN: true }),
        fc.subarray([ESurfaceZone.TOP, ESurfaceZone.BOTTOM, ESurfaceZone.SIDE], { minLength: 1 }),
        fc.boolean(),
        (width, zones, ranged) => {
          const mesh = meshPart(
            plate([pattern({ zones, width, ...(ranged ? { edgeRanges: ["bas"] } : {}) })]),
            { tolerance: 0.2 },
          );
          const report = analyzeMesh(mesh, 1e-6);
          expect(report.watertight).toBe(true);
          expect(report.volume).toBeCloseTo(9600, 4);
          for (const group of patternGroups(mesh)) {
            if (group.coveredZone === ESurfaceZone.SIDE) continue;
            // Bande exacte à la tolérance près : un passage trop près d'un sommet est omis.
            for (const corner of corners(mesh, group)) {
              expect(corner.v).toBeLessThanOrEqual(width + 0.2);
            }
          }
        },
      ),
      { numRuns: 12 },
    );
  });
});
