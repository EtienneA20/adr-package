import type Konva from "konva";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { Circle, Group, Layer, Line, Rect, Shape } from "react-konva";

import type { IShapeDocument } from "../../document";
import {
  EEditorPreviewKind,
  type IEditorPreview,
  type IViewport,
  worldToScreen,
} from "../../react";
import type { IHit, Selection } from "../../selection";
import type { ISnapGuide } from "../../snap";
import type { ICanvasRenderers } from "../canvas-renderers";
import type { ICanvasTheme } from "../canvas-theme";
import { editOverlay, type ISegmentHighlight } from "../edit-overlay";
import { traceSegment } from "../trace-contour";

/**
 * Propriétés de {@link EditLayer}.
 *
 * @internal
 */
export interface IEditLayerProps {
  /** Document. */
  readonly document: IShapeDocument;
  /** Sélection. */
  readonly selection: Selection;
  /** Élément survolé. */
  readonly hover: IHit | undefined;
  /** Aides d'aimantation du geste en cours. */
  readonly guides: readonly ISnapGuide[];
  /** Aperçu du geste en cours. */
  readonly preview: IEditorPreview | undefined;
  /** Vue. */
  readonly viewport: IViewport;
  /** Thème. */
  readonly theme: ICanvasTheme;
  /** Rendus. */
  readonly renderers: Required<ICanvasRenderers>;
}

/** Propriétés de `SegmentHighlights`. */
interface ISegmentHighlightsProps {
  /** Segments à l'écran. */
  readonly segments: readonly ISegmentHighlight[];
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/**
 * Segments sélectionnés, surlignés.
 *
 * @param props - Segments à l'écran et thème.
 * @returns Le nœud.
 */
function SegmentHighlights(props: ISegmentHighlightsProps): ReactElement {
  const { segments, theme } = props;
  const draw = (context: Konva.Context, shape: Konva.Shape): void => {
    context.beginPath();
    for (const { segment } of segments) traceSegment(context, segment);
    context.strokeShape(shape);
  };
  return (
    <Shape
      name="segments"
      sceneFunc={draw}
      stroke={theme.colors.selection}
      strokeWidth={theme.sizes.selectionWidth}
      listening={false}
    />
  );
}

/**
 * Aperçu du geste en cours : rectangle de sélection, ou trait pointillé d'une cote ou d'une
 * calibration avec ses deux extrémités.
 *
 * @param preview - Aperçu.
 * @param viewport - Vue.
 * @param theme - Thème.
 * @returns Le nœud.
 */
function previewNode(preview: IEditorPreview, viewport: IViewport, theme: ICanvasTheme): ReactNode {
  const from = worldToScreen(viewport, preview.from);
  const to = worldToScreen(viewport, preview.to);
  if (preview.kind === EEditorPreviewKind.MARQUEE) {
    return (
      <Rect
        name="marquee"
        x={Math.min(from.x, to.x)}
        y={Math.min(from.y, to.y)}
        width={Math.abs(to.x - from.x)}
        height={Math.abs(to.y - from.y)}
        stroke={theme.colors.selection}
        strokeWidth={1}
        dash={[4, 3]}
      />
    );
  }
  return (
    <Group name="measure-preview">
      <Line
        points={[from.x, from.y, to.x, to.y]}
        stroke={theme.colors.guide}
        strokeWidth={1}
        dash={[6, 4]}
      />
      <Circle x={from.x} y={from.y} radius={3} fill={theme.colors.guide} />
      <Circle x={to.x} y={to.y} radius={3} fill={theme.colors.guide} />
    </Group>
  );
}

/**
 * Calque d'édition, redessiné à chaque geste : segments sélectionnés, poignées, ancres, aides
 * d'aimantation et aperçu.
 *
 * @param props - État à dessiner.
 * @returns Le calque.
 * @internal
 */
export function EditLayer(props: IEditLayerProps): ReactElement {
  const { document, selection, hover, guides, preview, viewport, theme, renderers } = props;
  const overlay = useMemo(
    () => editOverlay(document, { selection, hover, viewport, theme }),
    [document, selection, hover, viewport, theme],
  );
  return (
    <Layer name="edit" listening={false}>
      {overlay.segments.length > 0 ? (
        <SegmentHighlights segments={overlay.segments} theme={theme} />
      ) : null}
      {overlay.handles.map((handle) => renderers.handle(handle))}
      {overlay.anchors.map((anchor) => renderers.anchor(anchor))}
      {guides.map((guide) =>
        renderers.guide({
          guide,
          from: worldToScreen(viewport, guide.from),
          to: worldToScreen(viewport, guide.to),
          theme,
        }),
      )}
      {preview ? previewNode(preview, viewport, theme) : null}
    </Layer>
  );
}
