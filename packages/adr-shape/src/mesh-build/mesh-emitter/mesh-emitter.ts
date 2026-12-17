import { itemAt, numberAt } from "../../assert";
import type { PatternZone } from "../../material";
import type { EMeshGroupKind, IMeshData, IMeshGroup } from "../../mesh-data";

/**
 * Zone d'un maillage en construction.
 *
 * @internal
 */
export interface ISurfaceGroup {
  /** Nature. */
  readonly kind: EMeshGroupKind;
  /** Traitement de bord (`PROFILE`). */
  readonly treatmentId?: string;
  /** Motif de surface (`PATTERN`). */
  readonly patternId?: string;
  /** Zone recouverte par le motif (`PATTERN`). */
  readonly coveredZone?: PatternZone;
}

/**
 * Tampons d'un maillage indexé. Un coin réutilise le sommet déjà émis de sa classe de normale
 * qui a les mêmes coordonnées de texture ; les sommets d'une classe sont chaînés (en général
 * un seul, plusieurs sur une couture de texture).
 *
 * @internal
 */
export class MeshEmitter {
  /** Premier sommet émis de chaque classe (−1 : aucun). */
  private readonly first: number[];
  /** Sommet suivant de la même classe (−1 : aucun). */
  private readonly next: number[] = [];
  /** Positions. */
  private readonly positions: number[] = [];
  /** Normales unitaires. */
  private readonly normals: number[] = [];
  /** Coordonnées de texture. */
  private readonly uvs: number[] = [];
  /** Indices. */
  private readonly indices: number[] = [];

  /**
   * Crée des tampons vides.
   *
   * @param classCount - Nombre de classes de normale possibles.
   */
  constructor(classCount: number) {
    this.first = Array.from({ length: classCount }, () => -1);
  }

  /**
   * Sommet déjà émis d'une classe avec ces coordonnées de texture.
   *
   * @param normalClass - Classe.
   * @param u - Première coordonnée de texture.
   * @param v - Seconde coordonnée de texture.
   * @returns Le sommet, ou −1.
   */
  private find(normalClass: number, u: number, v: number): number {
    let vertex = numberAt(this.first, normalClass);
    while (vertex >= 0) {
      if (numberAt(this.uvs, 2 * vertex) === u && numberAt(this.uvs, 2 * vertex + 1) === v) {
        return vertex;
      }
      vertex = numberAt(this.next, vertex);
    }
    return -1;
  }

  /**
   * Émet un coin de triangle.
   *
   * @param normalClass - Classe de normale du coin.
   * @param data - Huit valeurs : position (mm), normale non normée, coordonnées de texture (mm).
   */
  corner(normalClass: number, data: readonly number[]): void {
    const u = numberAt(data, 6);
    const v = numberAt(data, 7);
    let index = this.find(normalClass, u, v);
    if (index < 0) {
      index = this.positions.length / 3;
      this.next.push(numberAt(this.first, normalClass));
      this.first[normalClass] = index;
      const nx = numberAt(data, 3);
      const ny = numberAt(data, 4);
      const nz = numberAt(data, 5);
      const length = Math.hypot(nx, ny, nz) || 1;
      this.positions.push(numberAt(data, 0), numberAt(data, 1), numberAt(data, 2));
      this.normals.push(nx / length, ny / length, nz / length);
      this.uvs.push(u, v);
    }
    this.indices.push(index);
  }

  /**
   * Maillage émis.
   *
   * @param groups - Zones.
   * @returns Le maillage en tableaux typés.
   */
  mesh(groups: readonly IMeshGroup[]): IMeshData {
    return {
      positions: Float32Array.from(this.positions),
      normals: Float32Array.from(this.normals),
      uvs: Float32Array.from(this.uvs),
      indices: Uint32Array.from(this.indices),
      groups,
    };
  }
}

/**
 * Zones contiguës d'une suite de triangles rangés par zone.
 *
 * @param triangleGroups - Zone de chaque triangle, dans l'ordre d'émission (croissant).
 * @param groups - Définition des zones.
 * @returns Les plages d'indices des zones non vides.
 * @internal
 */
export function groupRanges(
  triangleGroups: readonly number[],
  groups: readonly ISurfaceGroup[],
): IMeshGroup[] {
  const ranges: IMeshGroup[] = [];
  let start = 0;
  triangleGroups.forEach((group, triangle) => {
    if (triangleGroups[triangle + 1] === group) return;
    const end = 3 * (triangle + 1);
    ranges.push({ ...itemAt(groups, group), start, count: end - start });
    start = end;
  });
  return ranges;
}
