import { useEffect, useMemo, useState } from "react";
import type { Material } from "three";

import type { IShapeDocument } from "../../document";
import type { IMeshGroup } from "../../mesh";
import {
  createDocumentMaterials,
  createTextureCache,
  type IDocumentMaterials,
  type ITextureCache,
} from "../../three";

/**
 * Matériaux du document et cache de textures qui les sert.
 *
 * @internal
 */
export interface IViewerMaterials {
  /** Matériau d'une zone ; absent pour les matériaux d'aperçu. */
  readonly materialFor: ((group: IMeshGroup, partId: string) => Material) | undefined;
  /** Cache de textures : celui de l'application ou celui de la visionneuse. */
  readonly textures: ITextureCache;
}

/** Matériaux créés et ce dont ils dépendent. */
interface IViewerMaterialsState {
  readonly document: IShapeDocument;
  readonly enabled: boolean;
  readonly textures: ITextureCache;
  readonly materials: IDocumentMaterials | undefined;
}

/**
 * Indique si deux documents ont la même apparence : mêmes matériaux et mêmes apparences de
 * pièces. Les documents étant immuables à partage structurel, une comparaison par référence
 * suffit, et une édition de la géométrie ne recrée pas les matériaux.
 *
 * @param a - Premier document.
 * @param b - Second document.
 * @returns `true` si l'apparence est la même.
 */
function sameAppearance(a: IShapeDocument, b: IShapeDocument): boolean {
  return (
    a.materials === b.materials &&
    a.parts.length === b.parts.length &&
    a.parts.every((part, index) => {
      const other = b.parts[index];
      return other?.id === part.id && other.appearance === part.appearance;
    })
  );
}

/**
 * Crée l'état des matériaux.
 *
 * @param document - Document.
 * @param enabled - Matériaux du document demandés.
 * @param textures - Cache de textures.
 * @returns L'état.
 */
function materialsState(
  document: IShapeDocument,
  enabled: boolean,
  textures: ITextureCache,
): IViewerMaterialsState {
  return {
    document,
    enabled,
    textures,
    materials: enabled ? createDocumentMaterials(document, { textures }) : undefined,
  };
}

/**
 * Matériaux du document pour `ShapeViewer` : recréés quand l'apparence du document change
 * (matériaux, apparences des pièces), libérés quand ils sont remplacés ou au démontage. Sans
 * cache fourni, la visionneuse en garde un pour toute sa durée : un remaillage ne recharge pas
 * les images.
 *
 * @param document - Document.
 * @param enabled - Matériaux du document demandés (sinon matériaux d'aperçu).
 * @param textures - Cache de textures de l'application.
 * @returns Le matériau d'une zone (`undefined` pour les matériaux d'aperçu) et le cache utilisé.
 * @internal
 */
export function useViewerMaterials(
  document: IShapeDocument,
  enabled: boolean,
  textures: ITextureCache | undefined,
): IViewerMaterials {
  const cache = useMemo(() => textures ?? createTextureCache(), [textures]);
  const owned = textures === undefined;
  const [state, setState] = useState(() => materialsState(document, enabled, cache));
  let current = state;
  // Nouvelle apparence ou nouveau réglage : ajustement d'état pendant le rendu.
  if (
    state.enabled !== enabled ||
    state.textures !== cache ||
    !sameAppearance(state.document, document)
  ) {
    current = materialsState(document, enabled, cache);
    setState(current);
  }
  const { materials } = current;
  useEffect(() => () => materials?.dispose(), [materials]);
  useEffect(
    () => () => {
      if (owned) cache.dispose();
    },
    [cache, owned],
  );
  return { materialFor: materials?.materialFor, textures: cache };
}
