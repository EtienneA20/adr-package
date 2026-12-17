import { useMemo } from "react";

import { type IPart, partZoneMaterial, type IShapeDocument } from "../../document";
import { ESurfaceZone, resolveMaterial } from "../../material";
import type { IPartFill } from "../canvas-renderers";
import { useLoadedImages } from "../loaded-images";

/**
 * Remplissages des pièces d'un document : celui du matériau de la face haute de chaque pièce,
 * avec sa carte de couleur une fois chargée. Un remplissage est créé par matériau et partagé :
 * il ne change pas pendant l'édition de la géométrie, et les pièces mémoïsées du canevas ne
 * sont pas redessinées pour rien.
 *
 * @param document - Document.
 * @param enabled - Matériaux affichés.
 * @returns Le remplissage d'une pièce, ou `undefined` sans matériau (ou matériaux masqués).
 * @internal
 */
export function usePartFills(
  document: IShapeDocument,
  enabled: boolean,
): (part: IPart) => IPartFill | undefined {
  const { materials } = document;
  const urls = useMemo(
    () =>
      enabled
        ? materials.flatMap(({ maps }) => (maps.color === undefined ? [] : [maps.color]))
        : [],
    [materials, enabled],
  );
  const images = useLoadedImages(urls);
  const fills = useMemo(
    () =>
      new Map(
        materials.map((material): [string, IPartFill] => {
          const resolved = resolveMaterial(material);
          const image =
            resolved.maps.color === undefined ? undefined : images.get(resolved.maps.color);
          return [
            material.id,
            {
              color: resolved.color,
              ...(image ? { image } : {}),
              textureSize: resolved.textureSize,
              textureRotation: resolved.textureRotation,
            },
          ];
        }),
      ),
    [materials, images],
  );
  return (part) => {
    if (!enabled) return undefined;
    const material = partZoneMaterial(document, part, ESurfaceZone.TOP);
    return material && fills.get(material.id);
  };
}
