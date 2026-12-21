import { itemAt, valueOf } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import { type IShapeDocument, resolvePlacements } from "../../document";
import { EHandleSide } from "../../edit";
import { anchorIndex, findPathOfAnchor, pathSegments } from "../../path";
import { type IViewport, worldToScreen } from "../../react";
import {
  ESelectionKind,
  type IHit,
  isSelected,
  type Selection,
  selectionKey,
  type SelectionItem,
} from "../../selection";
import { applyToPoint } from "../../transform";
import { EPSILON } from "../../units";
import { type IVec2, vec2Add, vec2Distance, vec2Length } from "../../vector";
import type { IAnchorRenderProps, IHandleRenderProps } from "../canvas-renderers";
import type { ICanvasTheme } from "../canvas-theme";

/**
 * Segment sélectionné, en pixels de l'écran.
 *
 * @internal
 */
export interface ISegmentHighlight {
  /** Clé stable. */
  readonly key: string;
  /** Segment à l'écran. */
  readonly segment: ICubicBezier;
}

/**
 * Éléments d'édition à dessiner : ancres des pièces actives, poignées des ancres
 * sélectionnées, segments sélectionnés.
 *
 * @internal
 */
export interface IEditOverlay {
  /** Ancres. */
  readonly anchors: readonly IAnchorRenderProps[];
  /** Poignées. */
  readonly handles: readonly IHandleRenderProps[];
  /** Segments sélectionnés. */
  readonly segments: readonly ISegmentHighlight[];
}

/** Contexte commun au calcul des éléments d'une pièce. */
interface IOverlayContext {
  /** Sélection. */
  readonly selection: Selection;
  /** Clé de l'élément survolé. */
  readonly hovered: string;
  /** Thème. */
  readonly theme: ICanvasTheme;
  /** Conversion d'un point de la pièce vers l'écran. */
  readonly toScreen: (point: IVec2) => IVec2;
}

/**
 * État d'un élément : sélectionné, survolé.
 *
 * @param context - Contexte.
 * @param item - Élément.
 * @returns Les deux drapeaux.
 */
function stateOf(
  context: IOverlayContext,
  item: SelectionItem,
): { readonly selected: boolean; readonly hovered: boolean } {
  return {
    selected: isSelected(context.selection, item),
    hovered: context.hovered === selectionKey(item),
  };
}

/**
 * Poignées non nulles d'une ancre sélectionnée.
 *
 * @param context - Contexte.
 * @param partId - Pièce.
 * @param anchor - Ancre.
 * @returns Les poignées.
 */
function handlesOf(
  context: IOverlayContext,
  partId: string,
  anchor: {
    readonly id: string;
    readonly position: IVec2;
    readonly handleIn: IVec2;
    readonly handleOut: IVec2;
  },
): IHandleRenderProps[] {
  const from = context.toScreen(anchor.position);
  return [EHandleSide.IN, EHandleSide.OUT].flatMap((side) => {
    const handle = side === EHandleSide.IN ? anchor.handleIn : anchor.handleOut;
    if (vec2Length(handle) < EPSILON) return [];
    const item = { kind: ESelectionKind.HANDLE, partId, anchorId: anchor.id, side } as const;
    const to = context.toScreen(vec2Add(anchor.position, handle));
    return [
      {
        partId,
        anchorId: anchor.id,
        side,
        from,
        to,
        ...stateOf(context, item),
        theme: context.theme,
      },
    ];
  });
}

/**
 * Vrai si les poignées d'une ancre se montrent : l'ancre ou l'une de ses poignées est
 * sélectionnée.
 *
 * @param selection - Sélection.
 * @param partId - Pièce.
 * @param anchorId - Ancre.
 * @returns Vrai pour montrer les poignées.
 */
function showsHandles(selection: Selection, partId: string, anchorId: string): boolean {
  return selection.some(
    (item) =>
      item.partId === partId &&
      (item.kind === ESelectionKind.ANCHOR || item.kind === ESelectionKind.HANDLE) &&
      item.anchorId === anchorId,
  );
}

/**
 * Segment sélectionné converti à l'écran, s'il existe encore.
 *
 * @param document - Document.
 * @param item - Segment sélectionné.
 * @param toScreen - Conversion vers l'écran.
 * @returns Le segment, ou `undefined`.
 */
function segmentOf(
  document: IShapeDocument,
  item: SelectionItem & { readonly anchorId: string },
  toScreen: (point: IVec2) => IVec2,
): ISegmentHighlight | undefined {
  const part = document.parts.find(({ id }) => id === item.partId);
  const path = part && findPathOfAnchor(part.contour, item.anchorId);
  const segment = path && pathSegments(path)[anchorIndex(path, item.anchorId)];
  if (!segment) return undefined;
  const { p0, p1, p2, p3 } = segment;
  return {
    key: selectionKey(item),
    segment: { p0: toScreen(p0), p1: toScreen(p1), p2: toScreen(p2), p3: toScreen(p3) },
  };
}

/**
 * État de l'éditeur utile aux éléments d'édition.
 *
 * @internal
 */
export interface IEditOverlayOptions {
  /** Sélection. */
  readonly selection: Selection;
  /** Élément survolé. */
  readonly hover: IHit | undefined;
  /** Vue. */
  readonly viewport: IViewport;
  /** Thème. */
  readonly theme: ICanvasTheme;
}

/** Côté minimal d'une ancre (pixels). */
const MIN_ANCHOR_SIZE = 3;

/**
 * Thème dont les ancres rétrécissent quand celles d'un tracé se touchent à l'écran (petit trou,
 * vue éloignée), pour qu'on voie encore la forme.
 *
 * @param theme - Thème.
 * @param points - Ancres d'un tracé, à l'écran.
 * @returns Le thème des ancres de ce tracé.
 */
function crowdedTheme(theme: ICanvasTheme, points: readonly IVec2[]): ICanvasTheme {
  const gaps = points.map((point, index) => vec2Distance(point, itemAt(points, index - 1)));
  const room = Math.min(...gaps) / 2;
  if (room >= theme.sizes.anchor) return theme;
  const anchor = Math.min(theme.sizes.anchor, Math.max(MIN_ANCHOR_SIZE, room));
  return { ...theme, sizes: { ...theme.sizes, anchor } };
}

/**
 * Éléments d'édition à dessiner : les ancres de chaque pièce non verrouillée qui a un élément
 * sélectionné ou survolé, les poignées des ancres sélectionnées et les segments sélectionnés.
 *
 * @param document - Document.
 * @param options - Sélection, survol, vue et thème.
 * @returns Les éléments, en pixels de l'écran.
 * @internal
 */
export function editOverlay(
  document: IShapeDocument,
  {
    selection,
    hover,
    viewport,
    theme,
  }: {
    readonly selection: Selection;
    readonly hover: IHit | undefined;
    readonly viewport: IViewport;
    readonly theme: ICanvasTheme;
  },
): IEditOverlay {
  const matrices = resolvePlacements(document);
  const active = new Set([...selection.map((item) => item.partId), hover?.item.partId]);
  const hovered = hover ? selectionKey(hover.item) : "";
  const anchors: IAnchorRenderProps[] = [];
  const handles: IHandleRenderProps[] = [];
  const segments: ISegmentHighlight[] = [];
  for (const part of document.parts.filter(
    (candidate) => !candidate.locked && active.has(candidate.id),
  )) {
    const matrix = valueOf(matrices, part.id);
    const toScreen = (point: IVec2): IVec2 => worldToScreen(viewport, applyToPoint(matrix, point));
    const context: IOverlayContext = { selection, hovered, theme, toScreen };
    for (const { anchor, anchorTheme } of [part.contour.outer, ...part.contour.holes].flatMap(
      (path) => {
        const points = path.anchors.map(({ position }) => toScreen(position));
        const anchorTheme = crowdedTheme(theme, points);
        return path.anchors.map((each) => ({ anchor: each, anchorTheme }));
      },
    )) {
      const item = { kind: ESelectionKind.ANCHOR, partId: part.id, anchorId: anchor.id } as const;
      anchors.push({
        partId: part.id,
        anchor,
        position: toScreen(anchor.position),
        ...stateOf(context, item),
        theme: anchorTheme,
      });
      if (showsHandles(selection, part.id, anchor.id))
        handles.push(...handlesOf(context, part.id, anchor));
    }
    for (const item of selection) {
      if (item.kind !== ESelectionKind.SEGMENT || item.partId !== part.id) continue;
      const highlight = segmentOf(document, item, toScreen);
      if (highlight) segments.push(highlight);
    }
  }
  return { anchors, handles, segments };
}
