import { assertArgument, assertPositive } from "../../assert";
import type { IBounds } from "../../measure";
import { EPSILON } from "../../units";
import { vec2 } from "../../vector";
import type { IViewport } from "../viewport";

/**
 * Vue qui montre `bounds` en entier, centré, dans une zone de `size` pixels avec une marge
 * (bouton « Ajuster », touche 0, ouverture d'un document).
 *
 * @param bounds - Zone du document à montrer (mm), par exemple `documentBounds(document)`.
 * @param size - Taille de la zone d'affichage (pixels), strictement positive.
 * @param margin - Marge de chaque côté (pixels, défaut 24), inférieure à la moitié de la taille.
 * @returns La vue. Une zone vide (un point) est montrée au zoom 1, centrée.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la taille n'est pas strictement positive ou
 * si la marge ne laisse aucune place.
 * @example
 * ```ts
 * setViewport(fitViewport(documentBounds(document), { width: 800, height: 600 }));
 * ```
 * @since 0.1.0
 */
export function fitViewport(
  bounds: IBounds,
  size: { readonly width: number; readonly height: number },
  margin = 24,
): IViewport {
  assertPositive(size.width, "width");
  assertPositive(size.height, "height");
  const free = Math.min(size.width, size.height) - 2 * margin;
  assertArgument(
    Number.isFinite(margin) && margin >= 0 && free > 0,
    "margin",
    margin,
    "une marge qui laisse de la place",
  );
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;
  const zoom =
    Math.max(width, height) < EPSILON
      ? 1
      : Math.min(
          (size.width - 2 * margin) / Math.max(width, EPSILON),
          (size.height - 2 * margin) / Math.max(height, EPSILON),
        );
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;
  return { zoom, offset: vec2(size.width / 2 - zoom * centerX, size.height / 2 + zoom * centerY) };
}
