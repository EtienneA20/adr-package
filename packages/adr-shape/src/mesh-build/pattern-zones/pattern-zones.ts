import { numberAt } from "../../assert";
import { ESurfaceZone, type PatternZone } from "../../material";
import { EMeshGroupKind } from "../../mesh-data";
import type { TriangleMesh } from "../../mesh-triangulate";
import type { ISurfaceGroup } from "../mesh-emitter";
import { bandCoordinates, bandOffset, type IPatternBand } from "../pattern-bands";

/**
 * Zone d'un triangle ou d'un flanc couvert par un motif : indice de son groupe et coordonnées
 * de texture de ses coins.
 *
 * @internal
 */
export interface IPatternHit {
  /** Indice du groupe `PATTERN` dans la liste des zones du maillage. */
  readonly group: number;
  /** Abscisse le long du bord et distance au bord de chaque coin (mm). */
  readonly coordinates: readonly (readonly [number, number])[];
}

/**
 * Zones `PATTERN` d'une plaque : un groupe par motif et par zone qu'il recouvre, placés après
 * les zones de la plaque. Un triangle de face appartient à la bande d'un motif si son centre
 * y est (la bande est bordée d'arêtes, aucun triangle ne la chevauche) ; un flanc, si son
 * milieu est sur un bord du motif. Le premier motif qui recouvre un triangle l'emporte ; les
 * zones profilées par un traitement de bord ne sont pas recouvertes.
 *
 * @internal
 */
export class PatternZones {
  /** Groupes `PATTERN`, dans l'ordre des motifs puis de leurs zones. */
  readonly groups: readonly ISurfaceGroup[];
  private readonly bands: readonly IPatternBand[];
  private readonly groupIndex = new Map<string, number>();
  private readonly tolerance: number;

  /**
   * Prépare les groupes.
   *
   * @param bands - Bandes des motifs.
   * @param firstGroup - Indice du premier groupe `PATTERN`.
   * @param tolerance - Tolérance du maillage (mm) : écart admis entre un flanc et le bord.
   */
  constructor(bands: readonly IPatternBand[], firstGroup: number, tolerance: number) {
    this.bands = bands;
    this.tolerance = tolerance;
    const groups: ISurfaceGroup[] = [];
    bands.forEach(({ pattern }, index) => {
      for (const zone of new Set(pattern.zones)) {
        this.groupIndex.set(`${String(index)}:${zone}`, firstGroup + groups.length);
        groups.push({ kind: EMeshGroupKind.PATTERN, patternId: pattern.id, coveredZone: zone });
      }
    });
    this.groups = groups;
  }

  /**
   * Bandes qui contiennent chaque triangle de la triangulation (par son centre).
   *
   * @param mesh - Triangulation du plan.
   * @returns Pour chaque triangle, l'appartenance à chaque bande.
   */
  memberships(mesh: TriangleMesh): boolean[][] {
    return Array.from({ length: mesh.triangleCount }, (_, triangle) => {
      const [a, b, c] = mesh.vertices(triangle);
      const x = (numberAt(mesh.xs, a) + numberAt(mesh.xs, b) + numberAt(mesh.xs, c)) / 3;
      const y = (numberAt(mesh.ys, a) + numberAt(mesh.ys, b) + numberAt(mesh.ys, c)) / 3;
      return this.bands.map((band) => bandOffset(band, x, y) < band.pattern.width);
    });
  }

  /**
   * Zone d'un triangle de face qu'aucun profil ne creuse.
   *
   * @param zone - Face (`TOP` ou `BOTTOM`).
   * @param membership - Bandes qui contiennent le triangle.
   * @param points - Coins, deux valeurs (x, y) par coin, dans l'ordre d'émission.
   * @returns Le groupe et les coordonnées du motif, ou `undefined` hors de tout motif.
   */
  face(
    zone: PatternZone,
    membership: readonly boolean[],
    points: readonly number[],
  ): IPatternHit | undefined {
    for (const [index, band] of this.bands.entries()) {
      const group = this.groupIndex.get(`${String(index)}:${zone}`);
      if (group === undefined || membership[index] !== true) continue;
      return { group, coordinates: bandCoordinates(band, points) };
    }
    return undefined;
  }

  /**
   * Zone d'un flanc, quadrilatère au-dessus d'une arête du pourtour.
   *
   * @param points - Extrémités de l'arête (x, y, x, y).
   * @returns Le groupe et les coordonnées du motif aux deux extrémités, ou `undefined`.
   */
  wall(points: readonly number[]): IPatternHit | undefined {
    const x = (numberAt(points, 0) + numberAt(points, 2)) / 2;
    const y = (numberAt(points, 1) + numberAt(points, 3)) / 2;
    for (const [index, band] of this.bands.entries()) {
      const group = this.groupIndex.get(`${String(index)}:${ESurfaceZone.SIDE}`);
      if (group === undefined || !(bandOffset(band, x, y) <= this.tolerance)) continue;
      return { group, coordinates: bandCoordinates(band, points) };
    }
    return undefined;
  }
}
