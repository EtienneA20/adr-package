import type { ReactNode } from "react";
import { Line } from "react-konva";

import { type IShapeDocument, resolvePlacements } from "../../document";
import { type IViewport, worldToScreen } from "../../react";
import type { ISymmetryAxis } from "../../symmetry";
import { applyToPoint, applyToVector } from "../../transform";
import { EPSILON } from "../../units";
import { vec2Add, vec2Length, vec2Scale } from "../../vector";
import type { ICanvasTheme } from "../canvas-theme";
import type { IElementSize } from "../use-element-size";

/** Motif du trait mixte de l'axe (pixels), comme un axe de symétrie dessiné à la main. */
const AXIS_DASH = [12, 4, 2, 4];

/**
 * Axe de symétrie actif, en trait mixte traversant toute la zone visible. L'axe est dans le
 * repère de la pièce : il est placé avec elle.
 *
 * @param document - Document.
 * @param symmetry - Axe actif (rien si absent ou si sa pièce n'existe plus).
 * @param viewport - Vue.
 * @param view - Taille de la zone et thème.
 * @returns Le nœud, ou `null`.
 * @internal
 */
export function symmetryLine(
  document: IShapeDocument,
  symmetry: ISymmetryAxis | undefined,
  viewport: IViewport,
  view: { readonly size: IElementSize; readonly theme: ICanvasTheme },
): ReactNode {
  if (!symmetry) return null;
  const matrix = resolvePlacements(document).get(symmetry.partId);
  const direction = matrix && applyToVector(matrix, symmetry.axis.direction);
  const length = direction ? vec2Length(direction) : 0;
  if (!matrix || !direction || length < EPSILON) return null;
  const point = applyToPoint(matrix, symmetry.axis.point);
  // Demi-longueur en mm couvrant la diagonale de la zone visible, d'où que parte l'axe.
  const reach = (view.size.width + view.size.height) / viewport.zoom + vec2Length(point);
  const unit = vec2Scale(direction, reach / length);
  const ends = [vec2Add(point, unit), vec2Add(point, vec2Scale(unit, -1))].map((end) =>
    worldToScreen(viewport, end),
  );
  return (
    <Line
      key="symmetry-axis"
      name="symmetry-axis"
      points={ends.flatMap(({ x, y }) => [x, y])}
      stroke={view.theme.colors.symmetryAxis}
      strokeWidth={view.theme.sizes.strokeWidth}
      dash={AXIS_DASH}
      listening={false}
    />
  );
}
