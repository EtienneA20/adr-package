import type { ICubicBezier } from "../../bezier";
import { type IContour, type IPath, pathSegments } from "../../path";
import { applyToPoint, type IMatrix2D } from "../../transform";
import type { IVec2 } from "../../vector";

/**
 * Sous-ensemble du contexte de dessin (Konva ou Canvas 2D) utilisé pour tracer un contour.
 *
 * @internal
 */
export type IPathContext = Pick<CanvasPath, "moveTo" | "bezierCurveTo" | "closePath">;

/**
 * Trace un tracé en Bézier cubiques natives du canevas : exactes à tout zoom, sans
 * aplatissement préalable.
 *
 * @param context - Contexte de dessin.
 * @param path - Tracé.
 * @param point - Conversion d'un point du tracé vers le repère de dessin.
 * @internal
 */
export function tracePath(
  context: IPathContext,
  path: IPath,
  point: (value: IVec2) => IVec2,
): void {
  const [first] = path.anchors;
  if (!first) return;
  const start = point(first.position);
  context.moveTo(start.x, start.y);
  for (const { p1, p2, p3 } of pathSegments(path)) {
    const [c1, c2, end] = [point(p1), point(p2), point(p3)];
    context.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, end.x, end.y);
  }
  if (path.closed) context.closePath();
}

/**
 * Trace un contour (extérieur et trous) dans un contexte de dessin ; avec la règle de
 * remplissage `evenodd`, les trous restent vides quel que soit leur sens.
 *
 * @param context - Contexte de dessin (le chemin courant est complété, pas commencé).
 * @param contour - Contour.
 * @param matrix - Transformation des points (placement, vue…).
 * @internal
 */
export function traceContour(context: IPathContext, contour: IContour, matrix: IMatrix2D): void {
  const point = (value: IVec2): IVec2 => applyToPoint(matrix, value);
  for (const path of [contour.outer, ...contour.holes]) tracePath(context, path, point);
}

/**
 * Trace une Bézier cubique isolée (segment sélectionné), déjà dans le repère de dessin.
 *
 * @param context - Contexte de dessin.
 * @param segment - Segment.
 * @internal
 */
export function traceSegment(context: IPathContext, segment: ICubicBezier): void {
  const { p0, p1, p2, p3 } = segment;
  context.moveTo(p0.x, p0.y);
  context.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
}
