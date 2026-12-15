import { itemAt } from "../../assert";
import type { IMeshData, IVec3 } from "../mesh-data";

/**
 * Boîte englobante de l'espace (mm).
 *
 * @example
 * ```ts
 * const height = bounds.max.z - bounds.min.z;
 * ```
 * @since 0.1.0
 */
export interface IBox3 {
  /** Coin minimal. */
  readonly min: IVec3;
  /** Coin maximal. */
  readonly max: IVec3;
}

/**
 * Bilan d'un maillage : étanchéité, défauts de topologie, volume et aire.
 *
 * @example
 * ```ts
 * if (!report.watertight) warn(`${report.boundaryEdges} arêtes ouvertes`);
 * ```
 * @since 0.1.0
 */
export interface IMeshReport {
  /**
   * Maillage fermé et orienté : chaque arête (sommets soudés par position) est partagée par
   * exactement deux triangles qui la parcourent en sens opposés.
   */
  readonly watertight: boolean;
  /** Arêtes portées par un seul triangle (bords ouverts). */
  readonly boundaryEdges: number;
  /** Arêtes portées par plus de deux triangles, ou deux fois dans le même sens. */
  readonly nonManifoldEdges: number;
  /** Volume (mm³), positif si les triangles sont orientés vers l'extérieur. */
  readonly volume: number;
  /** Aire de la surface (mm²). */
  readonly area: number;
  /** Boîte englobante des sommets. */
  readonly bounds: IBox3;
}

/**
 * Identifiant soudé de chaque sommet : deux sommets de même position (à `tolerance` près)
 * partagent un identifiant.
 *
 * @param positions - Positions.
 * @param tolerance - Pas de soudure (mm) ; 0 pour l'égalité exacte.
 * @returns Les identifiants, un par sommet.
 */
function weldIds(positions: Float32Array, tolerance: number): Uint32Array {
  const ids = new Uint32Array(positions.length / 3);
  const seen = new Map<string, number>();
  const key = (value: number) => (tolerance > 0 ? Math.round(value / tolerance) : value);
  for (let vertex = 0; vertex < ids.length; vertex++) {
    const offset = vertex * 3;
    const id = [offset, offset + 1, offset + 2]
      .map((index) => String(key(itemAt(positions, index))))
      .join(",");
    const known = seen.get(id);
    ids[vertex] = known ?? seen.size;
    if (known === undefined) seen.set(id, seen.size);
  }
  return ids;
}

/**
 * Compte les arêtes ouvertes et non manifold à partir des arêtes orientées des triangles. Un
 * triangle dégénéré (deux sommets soudés ensemble) est ignoré : il n'a pas de surface.
 *
 * @param indices - Indices des triangles.
 * @param ids - Identifiants soudés.
 * @returns Les deux compteurs.
 */
function edgeDefects(
  indices: Uint32Array,
  ids: Uint32Array,
): { boundaryEdges: number; nonManifoldEdges: number } {
  // Par arête non orientée a < b : [passages a → b, passages b → a].
  const edges = new Map<string, [number, number]>();
  for (let corner = 0; corner < indices.length; corner += 3) {
    const triangle = [0, 1, 2].map((offset) => itemAt(ids, itemAt(indices, corner + offset)));
    if (new Set(triangle).size < 3) continue;
    triangle.forEach((a, offset) => {
      const b = itemAt(triangle, (offset + 1) % 3);
      const key = a < b ? `${String(a)},${String(b)}` : `${String(b)},${String(a)}`;
      const counts = edges.get(key) ?? [0, 0];
      counts[a < b ? 0 : 1]++;
      edges.set(key, counts);
    });
  }
  let boundaryEdges = 0;
  let nonManifoldEdges = 0;
  for (const [forward, backward] of edges.values()) {
    if (forward + backward === 1) boundaryEdges++;
    else if (forward !== 1 || backward !== 1) nonManifoldEdges++;
  }
  return { boundaryEdges, nonManifoldEdges };
}

/**
 * Sommet d'index `vertex`.
 *
 * @param positions - Positions.
 * @param vertex - Index du sommet.
 * @returns Le point.
 */
function vertexAt(positions: Float32Array, vertex: number): IVec3 {
  const offset = vertex * 3;
  return {
    x: itemAt(positions, offset),
    y: itemAt(positions, offset + 1),
    z: itemAt(positions, offset + 2),
  };
}

/**
 * Volume signé (théorème de la divergence : somme des tétraèdres origine-triangle) et aire.
 *
 * @param mesh - Maillage.
 * @returns Le volume (mm³) et l'aire (mm²).
 */
function volumeAndArea(mesh: IMeshData): { volume: number; area: number } {
  let volume = 0;
  let area = 0;
  for (let corner = 0; corner < mesh.indices.length; corner += 3) {
    const a = vertexAt(mesh.positions, itemAt(mesh.indices, corner));
    const b = vertexAt(mesh.positions, itemAt(mesh.indices, corner + 1));
    const c = vertexAt(mesh.positions, itemAt(mesh.indices, corner + 2));
    const cross = {
      x: (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y),
      y: (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z),
      z: (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x),
    };
    volume += (a.x * cross.x + a.y * cross.y + a.z * cross.z) / 6;
    area += Math.hypot(cross.x, cross.y, cross.z) / 2;
  }
  return { volume, area };
}

/**
 * Boîte englobante des sommets ; boîte nulle à l'origine pour un maillage vide.
 *
 * @param positions - Positions.
 * @returns La boîte.
 */
function boundsOf(positions: Float32Array): IBox3 {
  if (positions.length === 0) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }
  let min = vertexAt(positions, 0);
  let max = min;
  for (let vertex = 1; vertex < positions.length / 3; vertex++) {
    const point = vertexAt(positions, vertex);
    min = { x: Math.min(min.x, point.x), y: Math.min(min.y, point.y), z: Math.min(min.z, point.z) };
    max = { x: Math.max(max.x, point.x), y: Math.max(max.y, point.y), z: Math.max(max.z, point.z) };
  }
  return { min, max };
}

/**
 * Analyse un maillage : étanchéité (arêtes soudées par position), défauts de topologie,
 * volume, aire et boîte englobante. Sert aux tests, à l'estimation d'une masse (volume ×
 * masse volumique) et au contrôle d'un fichier avant impression 3D.
 *
 * @param mesh - Maillage.
 * @param weldTolerance - Pas de soudure des sommets (mm, défaut 0 : positions identiques).
 * @returns Le bilan.
 * @example
 * ```ts
 * const { watertight, volume } = analyzeMesh(meshPart(plate));
 * const grams = (volume / 1000) * 7.85; // acier, g/cm³
 * ```
 * @since 0.1.0
 */
export function analyzeMesh(mesh: IMeshData, weldTolerance = 0): IMeshReport {
  const { boundaryEdges, nonManifoldEdges } = edgeDefects(
    mesh.indices,
    weldIds(mesh.positions, weldTolerance),
  );
  return {
    watertight: boundaryEdges === 0 && nonManifoldEdges === 0 && mesh.indices.length > 0,
    boundaryEdges,
    nonManifoldEdges,
    ...volumeAndArea(mesh),
    bounds: boundsOf(mesh.positions),
  };
}
