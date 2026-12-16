import { itemAt } from "../../assert";
import { createPath } from "../../create";
import { reversePath } from "../../edit";
import type { IAnchor, IPath } from "../../path";
import { vec2Distance, type IVec2 } from "../../vector";
import { appendAnchors, joinAnchors } from "../join-anchors";

/**
 * Résultat du chaînage : boucles fermées et nombre de suites restées ouvertes.
 *
 * @internal
 */
export interface IChainResult {
  readonly closed: readonly IPath[];
  readonly openCount: number;
}

/** Extrémité d'un tracé ouvert, indexée dans la grille. */
interface IEndpoint {
  readonly path: number;
  readonly atStart: boolean;
  readonly point: IVec2;
}

/**
 * Grille des extrémités, de pas `tolerance` : deux points à moins de `tolerance` sont dans la
 * même cellule ou dans des cellules voisines. La recherche reste en temps constant par
 * extrémité, même pour des milliers d'entités (au lieu d'une comparaison deux à deux).
 */
class EndpointGrid {
  private readonly cells = new Map<string, IEndpoint[]>();
  private readonly tolerance: number;

  /**
   * Crée une grille vide.
   *
   * @param tolerance - Pas de la grille (mm).
   */
  constructor(tolerance: number) {
    this.tolerance = tolerance;
  }

  /**
   * Clé de la cellule d'un point, décalée d'un pas.
   *
   * @param point - Point.
   * @param dx - Décalage en x (cellules).
   * @param dy - Décalage en y (cellules).
   * @returns La clé.
   */
  private key(point: IVec2, dx = 0, dy = 0): string {
    return `${String(Math.floor(point.x / this.tolerance) + dx)}:${String(Math.floor(point.y / this.tolerance) + dy)}`;
  }

  /**
   * Ajoute une extrémité.
   *
   * @param endpoint - Extrémité.
   */
  add(endpoint: IEndpoint): void {
    const key = this.key(endpoint.point);
    const cell = this.cells.get(key) ?? [];
    cell.push(endpoint);
    this.cells.set(key, cell);
  }

  /**
   * Première extrémité d'un tracé encore libre à moins de `tolerance` d'un point.
   *
   * @param point - Point.
   * @param free - Indique si un tracé est encore libre.
   * @returns L'extrémité, ou `undefined`.
   */
  find(point: IVec2, free: (path: number) => boolean): IEndpoint | undefined {
    for (const dx of [-1, 0, 1]) {
      for (const dy of [-1, 0, 1]) {
        const found = (this.cells.get(this.key(point, dx, dy)) ?? []).find(
          (endpoint) =>
            free(endpoint.path) && vec2Distance(endpoint.point, point) <= this.tolerance,
        );
        if (found) return found;
      }
    }
    return undefined;
  }
}

/**
 * Prolonge une suite d'ancres par sa fin tant qu'une extrémité libre la touche.
 *
 * @param start - Suite de départ.
 * @param paths - Tracés ouverts.
 * @param grid - Grille des extrémités.
 * @param used - Tracés déjà pris (mis à jour).
 * @returns La suite prolongée.
 */
function extend(
  start: readonly IAnchor[],
  paths: readonly IPath[],
  grid: EndpointGrid,
  used: boolean[],
): IAnchor[] {
  let anchors = [...start];
  for (;;) {
    const next = grid.find(itemAt(anchors, anchors.length - 1).position, (path) => !used[path]);
    if (next === undefined) return anchors;
    used[next.path] = true;
    const path = itemAt(paths, next.path);
    anchors = appendAnchors(anchors, (next.atStart ? path : reversePath(path)).anchors);
  }
}

/**
 * Ferme une suite dont les extrémités se touchent : la dernière ancre est soudée à la première.
 *
 * @param anchors - Suite d'au moins trois ancres.
 * @returns Le tracé fermé.
 */
function close(anchors: readonly IAnchor[]): IPath {
  const last = itemAt(anchors, anchors.length - 1);
  const first = itemAt(anchors, 0);
  const merged = {
    ...joinAnchors(last, first),
    id: first.id,
    position: first.position,
    kind: first.kind,
  };
  return createPath([merged, ...anchors.slice(1, -1)], true);
}

/**
 * Indique si une suite se referme : extrémités à moins de `tolerance`, et au moins un segment
 * entre elles hormis le retour.
 *
 * @param anchors - Suite.
 * @param tolerance - Distance de soudure.
 * @returns `true` si elle se referme.
 */
function closes(anchors: readonly IAnchor[], tolerance: number): boolean {
  const first = itemAt(anchors, 0).position;
  return (
    anchors.length > 2 &&
    vec2Distance(first, itemAt(anchors, anchors.length - 1).position) <= tolerance
  );
}

/**
 * Chaîne des tracés ouverts en boucles fermées, en soudant les extrémités à moins de
 * `tolerance` (un fichier DXF découpe souvent un contour en lignes et arcs séparés, parfois
 * dans le désordre ou à l'envers). Chaque suite est prolongée par sa fin, puis par son début
 * si elle ne s'est pas refermée. Un point touché par plus de deux extrémités se résout dans
 * l'ordre de la liste.
 *
 * @param paths - Tracés ouverts d'au moins deux ancres, d'identifiants d'ancres uniques.
 * @param tolerance - Distance de soudure (mm), strictement positive.
 * @returns Les boucles fermées et le nombre de suites restées ouvertes.
 * @internal
 */
export function chainPaths(paths: readonly IPath[], tolerance: number): IChainResult {
  const grid = new EndpointGrid(tolerance);
  paths.forEach(({ anchors }, path) => {
    grid.add({ path, atStart: true, point: itemAt(anchors, 0).position });
    grid.add({ path, atStart: false, point: itemAt(anchors, anchors.length - 1).position });
  });
  const used = paths.map(() => false);
  const closed: IPath[] = [];
  let openCount = 0;
  paths.forEach((path, index) => {
    if (used[index]) return;
    used[index] = true;
    let anchors: readonly IAnchor[] = extend(path.anchors, paths, grid, used);
    if (!closes(anchors, tolerance)) {
      const backward = reversePath(createPath(anchors, false)).anchors;
      anchors = reversePath(createPath(extend(backward, paths, grid, used), false)).anchors;
    }
    if (closes(anchors, tolerance)) closed.push(close(anchors));
    else openCount += 1;
  });
  return { closed, openCount };
}
