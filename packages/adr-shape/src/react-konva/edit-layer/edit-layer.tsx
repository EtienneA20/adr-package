import type Konva from "konva";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { Circle, Group, Layer, Line, Rect, Shape } from "react-konva";

import type { IShapeDocument } from "../../document";
import { EAxis } from "../../edit";
import { EAnchorKind } from "../../path";
import {
  EEditorPreviewKind,
  type IEditorPreview,
  type IRulerGuide,
  type IViewport,
  worldToScreen,
} from "../../react";
import type { IHit, Selection } from "../../selection";
import type { ISnapGuide } from "../../snap";
import type { ICanvasRenderers } from "../canvas-renderers";
import type { ICanvasTheme } from "../canvas-theme";
import { editOverlay, type ISegmentHighlight } from "../edit-overlay";
import { PreviewLabel } from "../preview-label";
import { tracePath, traceSegment } from "../trace-contour";
import type { IElementSize } from "../use-element-size";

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
  /** Repères tirés des règles. */
  readonly rulerGuides: readonly IRulerGuide[];
  /** Taille du canevas. */
  readonly size: IElementSize;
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

/** Données communes aux aperçus. */
type PreviewContext = Pick<IEditLayerProps, "viewport" | "theme" | "size">;

/**
 * Tracé d'une forme dessinée ou de la plume ; celui de la plume va jusqu'au pointeur et montre
 * ses ancres.
 *
 * @param preview - Aperçu.
 * @param context - Vue et thème.
 * @returns Les nœuds.
 */
function pathNode(preview: IEditorPreview, { viewport, theme }: PreviewContext): ReactNode {
  const { path } = preview;
  if (!path) return null;
  const isPen = preview.kind === EEditorPreviewKind.PEN;
  const none = { x: 0, y: 0 };
  const end = { id: "", position: preview.to, handleIn: none, handleOut: none };
  const shown = isPen
    ? { ...path, anchors: [...path.anchors, { ...end, kind: EAnchorKind.CORNER }] }
    : path;
  const draw = (context: Konva.Context, shape: Konva.Shape): void => {
    context.beginPath();
    tracePath(context, shown, (point) => worldToScreen(viewport, point));
    context.fillStrokeShape(shape);
  };
  const size = theme.sizes.anchor;
  return (
    <Group name="path-preview">
      <Shape
        sceneFunc={draw}
        stroke={theme.colors.selection}
        strokeWidth={theme.sizes.strokeWidth}
        {...(!isPen && { fill: theme.colors.partFill })}
      />
      {(isPen ? path.anchors : []).map((anchor, index) => {
        const { x, y } = worldToScreen(viewport, anchor.position);
        return (
          <Rect
            key={anchor.id}
            x={x - size / 2}
            y={y - size / 2}
            width={size}
            height={size}
            // La première ancre, pleine, est celle qui ferme le tracé.
            fill={index === 0 ? theme.colors.selection : theme.colors.anchorFill}
            stroke={theme.colors.selection}
            strokeWidth={1}
          />
        );
      })}
    </Group>
  );
}

/**
 * Trait pointillé d'une cote, d'une calibration ou d'une mesure, avec ses deux extrémités.
 *
 * @param preview - Aperçu.
 * @param context - Vue et thème.
 * @returns Les nœuds.
 */
function lineNode(preview: IEditorPreview, { viewport, theme }: PreviewContext): ReactNode {
  const from = worldToScreen(viewport, preview.from);
  const to = worldToScreen(viewport, preview.to);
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
 * Rectangle de sélection.
 *
 * @param preview - Aperçu.
 * @param context - Vue et thème.
 * @returns Le nœud.
 */
function marqueeNode(preview: IEditorPreview, { viewport, theme }: PreviewContext): ReactNode {
  const from = worldToScreen(viewport, preview.from);
  const to = worldToScreen(viewport, preview.to);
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

/** Dessin de chaque aperçu. */
const PREVIEW_NODES: Readonly<
  Record<EEditorPreviewKind, (preview: IEditorPreview, context: PreviewContext) => ReactNode>
> = {
  [EEditorPreviewKind.MARQUEE]: marqueeNode,
  [EEditorPreviewKind.DIMENSION]: lineNode,
  [EEditorPreviewKind.CALIBRATE]: lineNode,
  [EEditorPreviewKind.MEASURE]: lineNode,
  [EEditorPreviewKind.SHAPE]: pathNode,
  [EEditorPreviewKind.PEN]: pathNode,
};

/**
 * Ligne d'un repère, d'un bord à l'autre du canevas.
 *
 * @param guide - Repère.
 * @param context - Vue, thème et taille.
 * @returns Le nœud.
 */
function rulerGuideNode(guide: IRulerGuide, { viewport, theme, size }: PreviewContext): ReactNode {
  const { x, y } = worldToScreen(viewport, { x: guide.position, y: guide.position });
  const points = guide.axis === EAxis.X ? [x, 0, x, size.height] : [0, y, size.width, y];
  return (
    <Line
      key={guide.id}
      name="ruler-guide"
      points={points}
      stroke={theme.colors.guide}
      strokeWidth={1}
      opacity={0.7}
    />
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
  const { size, rulerGuides } = props;
  const context = { viewport, theme, size };
  const overlay = useMemo(
    () => editOverlay(document, { selection, hover, viewport, theme }),
    [document, selection, hover, viewport, theme],
  );
  return (
    <Layer name="edit" listening={false}>
      {rulerGuides.map((guide) => rulerGuideNode(guide, context))}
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
      {preview ? PREVIEW_NODES[preview.kind](preview, context) : null}
      {preview?.text === undefined ? null : (
        <PreviewLabel
          text={preview.text}
          at={worldToScreen(viewport, preview.to)}
          size={size}
          theme={theme}
        />
      )}
    </Layer>
  );
}
