import { defined } from "../../assert";
import { EDimensionKind, type Dimension, type PointRef } from "../../document";
import type { IPathLocation } from "../../path";

/** Report d'une position de l'ancien tracé sur le nouveau. */
export type Remap = (location: IPathLocation) => IPathLocation | undefined;

/**
 * Reporte un point de cote s'il désigne une position sur le contour de la pièce modifiée.
 *
 * @param ref - Point de cote.
 * @param partId - Pièce modifiée.
 * @param remap - Report des positions (toujours défini sur un contour fermé).
 * @returns Le point, reporté ou inchangé (même objet).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si une position n'a pas de report.
 */
function remapRef(ref: PointRef, partId: string, remap: Remap): PointRef {
  if (!("location" in ref) || ref.partId !== partId) return ref;
  const location = defined(remap(ref.location), "report d'une position de cote");
  const same = location.anchorId === ref.location.anchorId && location.t === ref.location.t;
  return same ? ref : { ...ref, location };
}

/**
 * Reporte les points d'une cote.
 *
 * @param dimension - Cote.
 * @param partId - Pièce modifiée.
 * @param remap - Report des positions.
 * @returns La cote, reportée ou inchangée (même objet).
 */
function remapDimension(dimension: Dimension, partId: string, remap: Remap): Dimension {
  if (dimension.kind === EDimensionKind.DISTANCE) {
    const from = remapRef(dimension.from, partId, remap);
    const to = remapRef(dimension.to, partId, remap);
    return from === dimension.from && to === dimension.to ? dimension : { ...dimension, from, to };
  }
  if (dimension.kind === EDimensionKind.RADIUS) {
    const at = remapRef(dimension.at, partId, remap);
    return at === dimension.at ? dimension : { ...dimension, at };
  }
  return dimension;
}

/**
 * Reporte les positions des cotes posées sur le contour d'une pièce après un changement de
 * topologie (insertion, suppression d'ancre), comme celles de ses repères. Les cotes par
 * point nommé ou par plage suivent déjà leurs repères.
 *
 * @param dimensions - Cotes du document.
 * @param partId - Pièce modifiée.
 * @param remap - Report des positions.
 * @returns Les cotes reportées, et les versions d'avant de celles qui ont changé (pour
 * l'inverse).
 * @internal
 */
export function remapDimensions(
  dimensions: readonly Dimension[],
  partId: string,
  remap: Remap,
): { readonly dimensions: readonly Dimension[]; readonly changed: readonly Dimension[] } {
  const remapped = dimensions.map((dimension) => remapDimension(dimension, partId, remap));
  const changed = dimensions.filter((dimension, index) => remapped[index] !== dimension);
  return { dimensions: remapped, changed };
}
