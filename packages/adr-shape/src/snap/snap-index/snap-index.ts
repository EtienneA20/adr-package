import { defined, itemAt } from "../../assert";
import {
  anchorRefKey,
  resolvePlacements,
  type IAnchorRef,
  type IGridSettings,
  type IPart,
  type IShapeDocument,
} from "../../document";
import { anchorIndex, findPathOfAnchor, pathSegments, samplePath, type IPath } from "../../path";
import { applyToPoint, type IMatrix2D } from "../../transform";
import { segmentMidpoint } from "../segment-midpoint";
import { ESnapKind } from "../snap-kind";
import type { ISnapTarget } from "../snap-target";

/**
 * Points aimantables d'un document, dans son repère, et sa grille. Se calcule une fois au
 * début d'un geste (`createSnapIndex`), puis sert à chaque mouvement du pointeur.
 *
 * @example
 * ```ts
 * const index: ISnapIndex = createSnapIndex(document, { exclude: dragged });
 * ```
 * @since 0.1.0
 */
export interface ISnapIndex {
  /** Ancres, points nommés et milieux de segments. */
  readonly targets: readonly ISnapTarget[];
  /** Grille du document. */
  readonly grid: IGridSettings;
}

/**
 * Options de `createSnapIndex`.
 *
 * @example
 * ```ts
 * const options: ICreateSnapIndexOptions = { exclude: [{ partId, anchorId }] };
 * ```
 * @since 0.1.0
 */
export interface ICreateSnapIndexOptions {
  /**
   * Ancres déplacées par le geste : ni elles, ni les milieux des segments qui les touchent, ni
   * les points nommés de ces segments ne sont des cibles (ils suivent le pointeur).
   */
  readonly exclude?: readonly IAnchorRef[];
}

/** Ce qu'il faut pour indexer les tracés d'une pièce. */
interface IPartContext {
  readonly part: IPart;
  readonly matrix: IMatrix2D;
  readonly excluded: ReadonlySet<string>;
}

/**
 * Une ancre de la pièce est-elle déplacée par le geste ?
 *
 * @param context - Pièce et ancres exclues.
 * @param anchorId - Ancre de la pièce.
 * @returns `true` si l'ancre suit le pointeur.
 */
function isExcluded(context: IPartContext, anchorId: string): boolean {
  return context.excluded.has(anchorRefKey({ partId: context.part.id, anchorId }));
}

/**
 * Ancres et milieux de segments d'un tracé.
 *
 * @param context - Pièce, matrice de placement et ancres exclues.
 * @param path - Tracé de la pièce.
 * @returns Les cibles, dans le repère du document.
 */
function pathTargets(context: IPartContext, path: IPath): ISnapTarget[] {
  const { part, matrix } = context;
  const segments = pathSegments(path);
  return path.anchors.flatMap((anchor, index) => {
    const targets: ISnapTarget[] = [];
    const moved = isExcluded(context, anchor.id);
    if (!moved) {
      const position = applyToPoint(matrix, anchor.position);
      targets.push({ kind: ESnapKind.ANCHOR, position, partId: part.id, anchorId: anchor.id });
    }
    const segment = segments[index];
    const next = itemAt(path.anchors, (index + 1) % path.anchors.length);
    if (segment && !moved && !isExcluded(context, next.id)) {
      const position = applyToPoint(matrix, segmentMidpoint(segment));
      targets.push({ kind: ESnapKind.MIDPOINT, position, partId: part.id, anchorId: anchor.id });
    }
    return targets;
  });
}

/**
 * Le point nommé est-il entraîné par le geste (sur une ancre ou un segment déplacé) ?
 *
 * @param context - Pièce et ancres exclues.
 * @param path - Tracé du point nommé.
 * @param anchorId - Ancre de sa position.
 * @param t - Paramètre de sa position.
 * @returns `true` si le point suit le pointeur.
 */
function followsGesture(context: IPartContext, path: IPath, anchorId: string, t: number): boolean {
  if (isExcluded(context, anchorId)) return true;
  if (t === 0) return false;
  const next = itemAt(path.anchors, (anchorIndex(path, anchorId) + 1) % path.anchors.length);
  return isExcluded(context, next.id);
}

/**
 * Points nommés d'une pièce ; ceux qui désignent une ancre absente sont ignorés.
 *
 * @param context - Pièce, matrice de placement et ancres exclues.
 * @returns Les cibles, dans le repère du document.
 */
function namedPointTargets(context: IPartContext): ISnapTarget[] {
  const { part, matrix } = context;
  return part.namedPoints.flatMap((point) => {
    const { anchorId, t } = point.location;
    const path = findPathOfAnchor(part.contour, anchorId);
    if (!path || followsGesture(context, path, anchorId, t)) return [];
    const position = applyToPoint(matrix, samplePath(path, point.location).point);
    return [{ kind: ESnapKind.NAMED_POINT, position, partId: part.id, name: point.name }];
  });
}

/**
 * Indexe les points aimantables d'un document : ancres, points nommés et milieux de segments
 * de toutes les pièces, placées (assemblage résolu). Le milieu d'un segment est pris à
 * mi-longueur. Un point nommé dont l'ancre n'existe plus est ignoré (`validateDocument` le
 * signale).
 *
 * @param document - Document.
 * @param options - Ancres déplacées par le geste, exclues des cibles.
 * @returns L'index, à passer à `snapPoint`.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si un point nommé d'ancrage désigne une ancre
 * absente (voir `resolvePlacements`).
 * @example
 * ```ts
 * const index = createSnapIndex(document, { exclude: [{ partId, anchorId }] });
 * const { point } = snapPoint(pointer, index, { radius: 1 });
 * ```
 * @since 0.1.0
 */
export function createSnapIndex(
  document: IShapeDocument,
  options: ICreateSnapIndexOptions = {},
): ISnapIndex {
  const excluded = new Set((options.exclude ?? []).map(anchorRefKey));
  const matrices = resolvePlacements(document);
  const targets = document.parts.flatMap((part) => {
    const matrix = defined(matrices.get(part.id), `placement de la pièce « ${part.id} »`);
    const context: IPartContext = { part, matrix, excluded };
    const paths = [part.contour.outer, ...part.contour.holes];
    return [...paths.flatMap((path) => pathTargets(context, path)), ...namedPointTargets(context)];
  });
  return { targets, grid: document.grid };
}
