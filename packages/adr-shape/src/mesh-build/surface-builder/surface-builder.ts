import { numberAt } from "../../assert";
import type { IMeshData } from "../../mesh-data";
import { EdgeTable } from "../../mesh-triangulate";
import { MeshEmitter, groupRanges, type ISurfaceGroup } from "../mesh-emitter";

/**
 * Réglages de l'assemblage d'une surface.
 *
 * @internal
 */
export interface ISurfaceBuildOptions {
  /** Zones, dans l'ordre où elles sont émises. */
  readonly groups: readonly ISurfaceGroup[];
  /** Angle au-delà duquel deux triangles voisins ne partagent pas leur normale (radians). */
  readonly creaseAngle: number;
  /** Arêtes toujours vives (ruptures de pente déclarées), par sommets géométriques. */
  readonly hard?: (a: number, b: number) => boolean;
}

/**
 * Représentant de la classe d'un élément, avec compression de chemin (ensembles disjoints de
 * Tarjan).
 *
 * @param parents - Parent de chaque élément, modifié en place.
 * @param element - Élément.
 * @returns Le représentant.
 */
function findRoot(parents: number[], element: number): number {
  let root = element;
  while (numberAt(parents, root) !== root) root = numberAt(parents, root);
  let current = element;
  while (current !== root) {
    const next = numberAt(parents, current);
    parents[current] = root;
    current = next;
  }
  return root;
}

/**
 * Coin suivant dans son triangle.
 *
 * @param corner - Coin.
 * @returns Le coin suivant (sens trigonométrique).
 */
function nextCorner(corner: number): number {
  return corner % 3 === 2 ? corner - 2 : corner + 1;
}

/**
 * Réunit les classes de deux éléments.
 *
 * @param parents - Parent de chaque élément, modifié en place.
 * @param a - Élément.
 * @param b - Élément.
 */
function union(parents: number[], a: number, b: number): void {
  parents[findRoot(parents, a)] = findRoot(parents, b);
}

/**
 * Maillage indexé en construction : des sommets géométriques partagés, des triangles qui
 * portent leurs coordonnées de texture par coin. `build` en déduit les sommets émis : un coin
 * partage le sommet de ses voisins (même normale lissée) tant que l'arête qui les sépare n'est
 * pas vive et que leurs coordonnées de texture sont égales. C'est le lissage par angle d'arête
 * vive des modeleurs : les ruptures de pente et les arêtes du contour restent nettes, une
 * surface courbe reste lisse, sans dépendre de l'ordre de construction.
 *
 * @internal
 */
export class SurfaceBuilder {
  /** Positions des sommets géométriques. */
  private readonly positions: number[] = [];
  /** Sommets des coins, trois par triangle. */
  private readonly corners: number[] = [];
  /** Coordonnées de texture des coins, deux par coin. */
  private readonly uvs: number[] = [];
  /** Zone de chaque triangle. */
  private readonly triangleGroups: number[] = [];

  /**
   * Ajoute un sommet géométrique.
   *
   * @param x - Abscisse (mm).
   * @param y - Ordonnée (mm).
   * @param z - Altitude (mm).
   * @returns Son indice.
   */
  addVertex(x: number, y: number, z: number): number {
    this.positions.push(x, y, z);
    return this.positions.length / 3 - 1;
  }

  /**
   * Ajoute un triangle, orienté dans le sens trigonométrique vu de l'extérieur.
   *
   * @param group - Indice de sa zone dans `ISurfaceBuildOptions.groups`.
   * @param vertices - Ses trois sommets géométriques.
   * @param uvs - Coordonnées de texture de ses trois coins (six valeurs).
   */
  addTriangle(
    group: number,
    vertices: readonly [number, number, number],
    uvs: readonly number[],
  ): void {
    this.corners.push(vertices[0], vertices[1], vertices[2]);
    for (const value of uvs) this.uvs.push(value);
    this.triangleGroups.push(group);
  }

  /**
   * Normales non normées des triangles : produit vectoriel de deux côtés, de norme double de
   * l'aire. Sommées telles quelles, elles pondèrent chaque triangle par son aire.
   *
   * @returns Trois composantes par triangle.
   */
  private faceNormals(): number[] {
    const normals: number[] = [];
    const coordinate = (corner: number, axis: number): number =>
      numberAt(this.positions, 3 * numberAt(this.corners, corner) + axis);
    for (let corner = 0; corner < this.corners.length; corner += 3) {
      const ax = coordinate(corner, 0);
      const ay = coordinate(corner, 1);
      const az = coordinate(corner, 2);
      const ux = coordinate(corner + 1, 0) - ax;
      const uy = coordinate(corner + 1, 1) - ay;
      const uz = coordinate(corner + 1, 2) - az;
      const vx = coordinate(corner + 2, 0) - ax;
      const vy = coordinate(corner + 2, 1) - ay;
      const vz = coordinate(corner + 2, 2) - az;
      normals.push(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    }
    return normals;
  }

  /**
   * Vrai si deux triangles voisins partagent leurs normales : même zone et pli en deçà de
   * l'angle limite.
   *
   * @param first - Coin du premier triangle.
   * @param second - Coin du second.
   * @param normals - Normales non normées des triangles.
   * @param cosine - Cosinus de l'angle limite.
   * @returns `true` si la surface est lisse entre eux.
   */
  private canSmooth(
    first: number,
    second: number,
    normals: readonly number[],
    cosine: number,
  ): boolean {
    const t1 = Math.floor(first / 3);
    const t2 = Math.floor(second / 3);
    if (numberAt(this.triangleGroups, t1) !== numberAt(this.triangleGroups, t2)) return false;
    const x1 = numberAt(normals, 3 * t1);
    const y1 = numberAt(normals, 3 * t1 + 1);
    const z1 = numberAt(normals, 3 * t1 + 2);
    const x2 = numberAt(normals, 3 * t2);
    const y2 = numberAt(normals, 3 * t2 + 1);
    const z2 = numberAt(normals, 3 * t2 + 2);
    return x1 * x2 + y1 * y2 + z1 * z2 >= cosine * Math.hypot(x1, y1, z1) * Math.hypot(x2, y2, z2);
  }

  /**
   * Classes de coins qui partagent une normale : deux triangles voisins par une arête qui
   * n'est pas vive et le long de laquelle la surface est lisse réunissent leurs coins posés
   * sur les deux extrémités de l'arête. Les voisins se trouvent par l'arête orientée opposée
   * (b → a pour a → b), l'orientation des triangles étant cohérente.
   *
   * @param options - Réglages.
   * @param normals - Normales non normées des triangles.
   * @returns Le parent de chaque coin (ensembles disjoints).
   */
  private smoothClasses(options: ISurfaceBuildOptions, normals: readonly number[]): number[] {
    const parents = Array.from({ length: this.corners.length }, (_, corner) => corner);
    const cosine = Math.cos(options.creaseAngle);
    const directed = new EdgeTable();
    for (let corner = 0; corner < this.corners.length; corner++) {
      const a = numberAt(this.corners, corner);
      const b = numberAt(this.corners, nextCorner(corner));
      const twin = directed.get(b, a);
      directed.set(a, b, corner);
      if (twin === undefined || options.hard?.(a, b) === true) continue;
      if (!this.canSmooth(corner, twin, normals, cosine)) continue;
      // Le jumeau va de b à a : son coin porte b, le suivant porte a.
      union(parents, corner, nextCorner(twin));
      union(parents, nextCorner(corner), twin);
    }
    return parents;
  }

  /**
   * Assemble le maillage : triangles rangés par zone, sommets émis par classe de coins et
   * coordonnées de texture, normales unitaires (somme des normales des triangles de la classe).
   *
   * @param options - Réglages.
   * @returns Le maillage.
   */
  build(options: ISurfaceBuildOptions): IMeshData {
    const normals = this.faceNormals();
    const parents = this.smoothClasses(options, normals);
    const sums = Array.from({ length: 3 * this.corners.length }, () => 0);
    for (let corner = 0; corner < this.corners.length; corner++) {
      const root = findRoot(parents, corner);
      const triangle = Math.floor(corner / 3);
      for (let axis = 0; axis < 3; axis++) {
        sums[3 * root + axis] =
          numberAt(sums, 3 * root + axis) + numberAt(normals, 3 * triangle + axis);
      }
    }
    const order = Array.from(
      { length: this.triangleGroups.length },
      (_, triangle) => triangle,
    ).sort(
      (first, second) =>
        numberAt(this.triangleGroups, first) - numberAt(this.triangleGroups, second),
    );
    const emitter = new MeshEmitter(this.corners.length);
    const data = [0, 0, 0, 0, 0, 0, 0, 0];
    for (const triangle of order) {
      for (let corner = 3 * triangle; corner < 3 * triangle + 3; corner++) {
        const root = findRoot(parents, corner);
        const vertex = numberAt(this.corners, corner);
        for (let axis = 0; axis < 3; axis++) {
          data[axis] = numberAt(this.positions, 3 * vertex + axis);
          data[3 + axis] = numberAt(sums, 3 * root + axis);
        }
        data[6] = numberAt(this.uvs, 2 * corner);
        data[7] = numberAt(this.uvs, 2 * corner + 1);
        emitter.corner(root, data);
      }
    }
    return emitter.mesh(
      groupRanges(
        order.map((triangle) => numberAt(this.triangleGroups, triangle)),
        options.groups,
      ),
    );
  }
}
