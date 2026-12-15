import { useCallback } from "react";

import type { IVec2 } from "../../vector";
import { useShapeEditor } from "../use-shape-editor";
import { useShapeEditorStore } from "../use-shape-editor-store";
import type { IViewport } from "../viewport";
import { fitDocument, panViewport } from "../viewport-actions";
import { screenToWorld, worldToScreen } from "../viewport-transform";
import { type IZoomLimits, zoomViewportAt } from "../zoom-viewport-at";

/**
 * Résultat de {@link useViewport}.
 *
 * @example
 * ```tsx
 * const { zoomAt, fitToDocument }: IUseViewportResult = useViewport();
 * ```
 * @since 0.1.0
 */
export interface IUseViewportResult {
  /** Vue courante. */
  readonly viewport: IViewport;
  /** Remplace la vue. */
  readonly setViewport: (viewport: IViewport) => void;
  /** Zoome de `factor` autour d'un point de l'écran (voir `zoomViewportAt`). */
  readonly zoomAt: (anchor: IVec2, factor: number, limits?: IZoomLimits) => void;
  /** Fait défiler la vue de `delta` pixels. */
  readonly panBy: (delta: IVec2) => void;
  /** Montre tout le document dans une zone de `size` pixels (voir `fitViewport`). */
  readonly fitToDocument: (
    size: { readonly width: number; readonly height: number },
    margin?: number,
  ) => void;
  /** Position à l'écran d'un point du document, dans la vue courante. */
  readonly worldToScreen: (point: IVec2) => IVec2;
  /** Point du document sous une position de l'écran, dans la vue courante. */
  readonly screenToWorld: (point: IVec2) => IVec2;
}

/**
 * Vue de l'éditeur (zoom, défilement) et ses conversions entre écran et document.
 *
 * @returns La vue et les actions.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` hors d'un `ShapeEditorProvider`.
 * @example
 * ```tsx
 * const { zoomAt } = useViewport();
 * <button type="button" onClick={() => zoomAt(vec2(400, 300), 1.25)}>Zoom +</button>;
 * ```
 * @since 0.1.0
 */
export function useViewport(): IUseViewportResult {
  const store = useShapeEditorStore();
  const viewport = useShapeEditor((state) => state.viewport);
  const zoomAt = useCallback(
    (anchor: IVec2, factor: number, limits?: IZoomLimits) => {
      store.setViewport(zoomViewportAt(store.getState().viewport, anchor, factor, limits));
    },
    [store],
  );
  const panBy = useCallback(
    (delta: IVec2) => {
      panViewport(store, delta);
    },
    [store],
  );
  const fitToDocument = useCallback(
    (size: { readonly width: number; readonly height: number }, margin?: number) => {
      fitDocument(store, size, margin);
    },
    [store],
  );
  return {
    viewport,
    setViewport: store.setViewport,
    zoomAt,
    panBy,
    fitToDocument,
    worldToScreen: useCallback((point: IVec2) => worldToScreen(viewport, point), [viewport]),
    screenToWorld: useCallback((point: IVec2) => screenToWorld(viewport, point), [viewport]),
  };
}
