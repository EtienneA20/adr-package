import { NoColorSpace, type Material, type MeshStandardMaterial } from "three";

import { type IPart, partZoneMaterial, type IShapeDocument } from "../../document";
import { ESurfaceZone } from "../../material";
import type { IMaterial, ISurfacePattern } from "../../material";
import { type IMeshGroup } from "../../mesh-data";
import { ownMaps, placedTexture } from "../material-maps";
import { createPreviewMaterials, type IPreviewColors } from "../preview-materials";
import { createTextureCache, type ITextureCache } from "../texture-cache";
import { toThreeMaterial } from "../to-three-material";

/**
 * Matériaux three.js d'un document, créés à la demande et partagés : un par matériau du
 * document, un par motif de pièce, et les matériaux d'aperçu pour les zones sans matériau.
 *
 * @example
 * ```ts
 * const materials = createDocumentMaterials(document);
 * const object = createDocumentObject(mesh, { materialFor: materials.materialFor });
 * // …
 * disposeObject(object);
 * materials.dispose();
 * ```
 * @since 0.1.0
 */
export interface IDocumentMaterials {
  /** Matériau d'une zone du maillage d'une pièce (forme attendue par `createDocumentObject`). */
  readonly materialFor: (group: IMeshGroup, partId: string) => Material;
  /** Libère les matériaux créés et leurs textures (et le cache, s'il a été créé ici). */
  dispose(): void;
}

/** État partagé de `createDocumentMaterials`. */
interface IMaterialsState {
  readonly document: IShapeDocument;
  readonly preview: Record<ESurfaceZone, MeshStandardMaterial>;
  readonly created: Map<string, MeshStandardMaterial>;
  readonly textures: () => ITextureCache;
}

/**
 * Matériau créé une seule fois pour une clé.
 *
 * @param state - État partagé.
 * @param key - Clé.
 * @param create - Création.
 * @returns Le matériau.
 */
function once(
  state: IMaterialsState,
  key: string,
  create: () => MeshStandardMaterial,
): MeshStandardMaterial {
  const existing = state.created.get(key);
  if (existing !== undefined) return existing;
  const material = create();
  state.created.set(key, material);
  return material;
}

/**
 * Matériau sous un motif : le sien, sinon celui de la zone recouverte.
 *
 * @param state - État partagé.
 * @param part - Pièce.
 * @param pattern - Motif.
 * @param group - Zone du motif.
 * @returns Le matériau, ou `undefined` (aperçu).
 */
function underlyingMaterial(
  state: IMaterialsState,
  part: IPart,
  pattern: ISurfacePattern,
  group: IMeshGroup,
): IMaterial | undefined {
  if (pattern.materialId !== undefined) {
    return state.document.materials.find(({ id }) => id === pattern.materialId);
  }
  return partZoneMaterial(state.document, part, group.coveredZone ?? ESurfaceZone.PATTERN);
}

/**
 * Matériau d'un motif : le matériau sous le motif (ou l'aperçu de la zone recouverte), avec la
 * carte de normales du motif à la place de la sienne. Les coordonnées de texture de la bande
 * sont l'abscisse le long du bord et la distance au bord, en mm : la carte se répète tous les
 * `step` mm, décalée de `offset`.
 *
 * @param state - État partagé.
 * @param part - Pièce.
 * @param pattern - Motif.
 * @param group - Zone du motif.
 * @returns Le matériau.
 */
function patternMaterial(
  state: IMaterialsState,
  part: IPart,
  pattern: ISurfacePattern,
  group: IMeshGroup,
): MeshStandardMaterial {
  const underlying = underlyingMaterial(state, part, pattern, group);
  const textures = state.textures();
  let material: MeshStandardMaterial;
  if (underlying === undefined) {
    material = state.preview[group.coveredZone ?? ESurfaceZone.PATTERN].clone();
    ownMaps(material);
  } else material = toThreeMaterial(underlying, { textures });
  material.normalMap?.dispose();
  material.normalMap = placedTexture(textures, pattern.normalMap, {
    size: pattern.step,
    rotation: 0,
    offset: pattern.offset,
    colorSpace: NoColorSpace,
  });
  material.normalScale.set(pattern.strength, pattern.strength);
  material.name = pattern.id;
  return material;
}

/**
 * Matériau d'une zone d'une pièce du document.
 *
 * @param state - État partagé.
 * @param part - Pièce.
 * @param group - Zone.
 * @returns Le matériau.
 */
function zoneMaterial(state: IMaterialsState, part: IPart, group: IMeshGroup): Material {
  if (group.kind === ESurfaceZone.PATTERN) {
    const pattern = part.appearance?.patterns.find(({ id }) => id === group.patternId);
    if (pattern === undefined) return state.preview[group.kind];
    const key = `motif\n${part.id}\n${pattern.id}\n${group.coveredZone ?? ""}`;
    return once(state, key, () => patternMaterial(state, part, pattern, group));
  }
  const material = partZoneMaterial(state.document, part, group.kind);
  if (material === undefined) return state.preview[group.kind];
  return once(state, `matériau\n${material.id}`, () =>
    toThreeMaterial(material, { textures: state.textures() }),
  );
}

/**
 * Options de `createDocumentMaterials`.
 *
 * @example
 * ```ts
 * const options: ICreateDocumentMaterialsOptions = { textures: createTextureCache() };
 * ```
 * @since 0.1.0
 */
export interface ICreateDocumentMaterialsOptions {
  /** Cache de textures partagé (défaut : un cache propre, libéré avec les matériaux). */
  readonly textures?: ITextureCache;
  /** Couleurs des zones sans matériau (défaut : couleurs d'aperçu). */
  readonly previewColors?: Partial<IPreviewColors>;
}

/**
 * Crée les matériaux three.js d'un document : chaque zone du maillage d'une pièce reçoit le
 * matériau que lui donne l'apparence de la pièce (`partZoneMaterial`, `toThreeMaterial`), sinon
 * le matériau d'aperçu de sa nature. Une zone de motif reçoit le matériau du motif, sinon celui
 * de la zone recouverte, avec la carte de normales du motif. Les matériaux sont créés à la
 * demande et partagés entre les pièces.
 *
 * À utiliser avec `createDocumentObject` pour rendre un document avec ses matériaux. Ils
 * reflètent le document reçu : en créer de nouveaux quand il change, et libérer les anciens.
 *
 * @param document - Document, qui contient les matériaux.
 * @param options - `textures` : cache partagé (sinon un cache propre, libéré avec les
 * matériaux) ; `previewColors` : couleurs des zones sans matériau.
 * @returns Les matériaux du document.
 * @example
 * ```ts
 * const textures = createTextureCache();
 * const materials = createDocumentMaterials(document, { textures });
 * scene.add(createDocumentObject(meshDocument(document), materials));
 * ```
 * @since 0.1.0
 */
export function createDocumentMaterials(
  document: IShapeDocument,
  options: ICreateDocumentMaterialsOptions = {},
): IDocumentMaterials {
  let ownCache: ITextureCache | undefined;
  const state: IMaterialsState = {
    document,
    preview: createPreviewMaterials(options.previewColors),
    created: new Map(),
    textures: () => options.textures ?? (ownCache ??= createTextureCache()),
  };
  return {
    materialFor: (group, partId) => {
      const part = document.parts.find(({ id }) => id === partId);
      return part === undefined ? state.preview[group.kind] : zoneMaterial(state, part, group);
    },
    dispose: () => {
      for (const material of [...state.created.values(), ...Object.values(state.preview)]) {
        material.dispose();
      }
      state.created.clear();
      ownCache?.dispose();
    },
  };
}
