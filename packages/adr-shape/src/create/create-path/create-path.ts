import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IAnchor, IContour, IPath } from "../../path";

/**
 * Vérifie que les identifiants d'ancre sont uniques.
 *
 * @param anchors - Ancres.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` au premier identifiant répété.
 */
function assertUniqueIds(anchors: readonly IAnchor[]): void {
  const seen = new Set<string>();
  for (const { id } of anchors) {
    if (seen.has(id)) {
      throw new ShapeError(
        EShapeErrorCode.INVALID_ARGUMENT,
        `L'identifiant d'ancre « ${id} » est utilisé plusieurs fois.`,
        { anchorId: id },
      );
    }
    seen.add(id);
  }
}

/**
 * Crée un tracé à partir d'ancres.
 *
 * @param anchors - Ancres, dans le sens de parcours.
 * @param closed - Fermé : un segment relie la dernière ancre à la première.
 * @returns Le tracé.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si deux ancres ont le même identifiant.
 * @example
 * ```ts
 * const path = createPath([createAnchor(vec2(0, 0)), createAnchor(vec2(10, 0))], false);
 * ```
 * @since 0.1.0
 */
export function createPath(anchors: readonly IAnchor[], closed: boolean): IPath {
  assertUniqueIds(anchors);
  return { anchors, closed };
}

/**
 * Crée un contour : un tracé extérieur et ses trous.
 *
 * L'orientation n'est pas corrigée ici (voir `normalizeOrientation`) et la géométrie n'est
 * pas validée (voir `validateContour`).
 *
 * @param outer - Tracé extérieur, fermé.
 * @param holes - Trous, fermés (défaut : aucun).
 * @returns Le contour.
 * @throws {@link ShapeError} `INVALID_PATH` si un tracé est ouvert ; `INVALID_ARGUMENT` si un
 * identifiant d'ancre apparaît deux fois dans le contour.
 * @example
 * ```ts
 * const ring = createContour(createCirclePath(vec2(0, 0), 20), [
 *   reversePath(createCirclePath(vec2(0, 0), 10)),
 * ]);
 * ```
 * @since 0.1.0
 */
export function createContour(outer: IPath, holes: readonly IPath[] = []): IContour {
  const paths = [outer, ...holes];
  const open = paths.findIndex((path) => !path.closed);
  if (open !== -1) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      open === 0
        ? "Le tracé extérieur doit être fermé."
        : `Le trou n° ${String(open)} doit être fermé.`,
      { pathIndex: open },
    );
  }
  assertUniqueIds(paths.flatMap((path) => path.anchors));
  return { outer, holes };
}
