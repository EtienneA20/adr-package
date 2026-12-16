import { itemAt } from "../../assert";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IAnchor, IContour, IPath } from "../../path";

/** Au-delà de ce nombre d'ancres, les doublons se cherchent avec un `Set`. */
const PAIRWISE_LIMIT = 8;

/**
 * Lève l'erreur d'un identifiant répété.
 *
 * @param id - Identifiant répété.
 * @throws {@link ShapeError} `DUPLICATE_ID` toujours.
 */
function duplicateId(id: string): never {
  throw new ShapeError(
    EShapeErrorCode.DUPLICATE_ID,
    `L'identifiant d'ancre « ${id} » est utilisé plusieurs fois.`,
    { anchorId: id },
  );
}

/**
 * Vérifie que les identifiants d'ancre sont uniques.
 *
 * Les petits tracés (une ligne, un arc, un rectangle) se comparent deux à deux : un `Set` par
 * tracé coûtait plus que la comparaison, et l'import d'un DXF crée des milliers de tels tracés.
 *
 * @param anchors - Ancres.
 * @throws {@link ShapeError} `DUPLICATE_ID` au premier identifiant répété.
 */
function assertUniqueIds(anchors: readonly IAnchor[]): void {
  if (anchors.length <= PAIRWISE_LIMIT) {
    for (let index = 0; index < anchors.length; index += 1) {
      const { id } = itemAt(anchors, index);
      for (let rank = index + 1; rank < anchors.length; rank += 1) {
        if (itemAt(anchors, rank).id === id) duplicateId(id);
      }
    }
    return;
  }
  const seen = new Set<string>();
  for (const { id } of anchors) {
    if (seen.has(id)) duplicateId(id);
    seen.add(id);
  }
}

/**
 * Crée un tracé à partir d'ancres.
 *
 * @param anchors - Ancres, dans le sens de parcours.
 * @param closed - Fermé : un segment relie la dernière ancre à la première.
 * @returns Le tracé.
 * @throws {@link ShapeError} `DUPLICATE_ID` si deux ancres ont le même identifiant.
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
 * @throws {@link ShapeError} `INVALID_PATH` si un tracé est ouvert ; `DUPLICATE_ID` si un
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
