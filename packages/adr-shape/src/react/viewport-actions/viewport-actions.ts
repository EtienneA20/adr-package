import { documentBounds } from "../../document";
import { type IVec2, vec2 } from "../../vector";
import { fitViewport } from "../fit-viewport";
import type { IShapeEditorStore } from "../shape-editor-store";
import { zoomViewportAt } from "../zoom-viewport-at";

/** Zone montrée pour un document vide : une feuille A4 paysage (mm). */
const EMPTY_DOCUMENT_BOUNDS = { minX: 0, minY: 0, maxX: 297, maxY: 210 };

/**
 * Taille d'une zone d'affichage (pixels).
 *
 * @internal
 */
export interface IViewSize {
  /** Largeur. */
  readonly width: number;
  /** Hauteur. */
  readonly height: number;
}

/**
 * Ajuste la vue au document (ou à un A4 s'il est vide).
 *
 * @param store - Store de l'éditeur.
 * @param size - Taille de la zone d'affichage (pixels).
 * @param margin - Marge (pixels) ; voir `fitViewport`.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la taille ou la marge ne conviennent pas.
 * @internal
 */
export function fitDocument(store: IShapeEditorStore, size: IViewSize, margin?: number): void {
  const bounds = documentBounds(store.getState().editor.document) ?? EMPTY_DOCUMENT_BOUNDS;
  store.setViewport(fitViewport(bounds, size, margin));
}

/**
 * Fait défiler la vue de `delta` pixels.
 *
 * @param store - Store de l'éditeur.
 * @param delta - Déplacement à l'écran (pixels).
 * @internal
 */
export function panViewport(store: IShapeEditorStore, delta: IVec2): void {
  const { zoom, offset } = store.getState().viewport;
  store.setViewport({ zoom, offset: vec2(offset.x + delta.x, offset.y + delta.y) });
}

/**
 * Zoome autour du centre de la zone d'affichage (touches + et −).
 *
 * @param store - Store de l'éditeur.
 * @param size - Taille de la zone d'affichage (pixels).
 * @param factor - Facteur de zoom.
 * @internal
 */
export function zoomCentered(store: IShapeEditorStore, size: IViewSize, factor: number): void {
  const center = vec2(size.width / 2, size.height / 2);
  store.setViewport(zoomViewportAt(store.getState().viewport, center, factor));
}
