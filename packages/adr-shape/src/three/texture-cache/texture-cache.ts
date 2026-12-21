import { RepeatWrapping, Texture, TextureLoader } from "three";

/**
 * Cache de textures : chaque image n'est chargée qu'une fois par URL, et chaque appel à `load`
 * renvoie une texture propre qui partage cette image (une seule copie en mémoire graphique).
 * Chaque matériau règle ainsi sa répétition, sa rotation et son espace colorimétrique sans
 * toucher aux autres. Partager un cache entre plusieurs documents évite de recharger les
 * textures d'un catalogue.
 *
 * @example
 * ```ts
 * const textures = createTextureCache();
 * const material = toThreeMaterial(walnut, { textures });
 * // …
 * material.dispose();
 * textures.dispose();
 * ```
 * @since 0.1.0
 */
export interface ITextureCache {
  /**
   * Texture d'une URL (ou data URL), répétée sur les deux axes. Elle appartient à l'appelant,
   * qui la libère (`dispose()`) ; l'image reste dans le cache.
   */
  load(url: string): Texture;
  /**
   * Prévient à chaque image arrivée, quand ses textures sont prêtes à l'affichage : une vue
   * rendue à la demande (`ShapeViewer`) s'y redessine. Renvoie la fonction de désabonnement.
   * Facultative pour un cache écrit par l'application, qui redessine alors elle-même la vue.
   */
  subscribe?(listener: () => void): () => void;
  /** Oublie les images chargées. Les textures déjà renvoyées restent utilisables. */
  dispose(): void;
}

/**
 * Chargeur d'images : la forme de `TextureLoader.load` dont le cache se sert.
 *
 * @example
 * ```ts
 * const loader: ITextureLoader = new TextureLoader().setPath("/textures/");
 * ```
 * @since 0.1.0
 */
export interface ITextureLoader {
  /** Lance le chargement et renvoie la texture tout de suite ; `onLoad` à l'arrivée de l'image. */
  load(url: string, onLoad: () => void): Texture;
}

/** Image d'une URL : texture chargée et textures qui attendent son arrivée. */
interface IImageEntry {
  readonly base: Texture;
  readonly pending: Set<Texture>;
  readonly state: { loaded: boolean };
}

/**
 * Lance le chargement d'une image. Une texture qui partage la source d'une autre sans avoir été
 * marquée à jour n'est jamais envoyée au processeur graphique, et le marquage avant l'arrivée
 * de l'image ferait avertir three.js à chaque image : les textures en attente sont donc
 * marquées à l'arrivée seulement.
 *
 * @param loader - Chargeur.
 * @param url - URL de l'image.
 * @param onReady - Appelée une fois les textures en attente marquées.
 * @returns L'entrée de l'image.
 */
function loadEntry(loader: ITextureLoader, url: string, onReady: () => void): IImageEntry {
  const pending = new Set<Texture>();
  const state = { loaded: false };
  const base = loader.load(url, () => {
    state.loaded = true;
    for (const texture of pending) texture.needsUpdate = true;
    pending.clear();
    onReady();
  });
  return { base, pending, state };
}

/**
 * Crée un cache de textures (voir {@link ITextureCache}).
 *
 * À utiliser pour partager les images des matériaux entre plusieurs matériaux ou documents
 * (`toThreeMaterial`, `createDocumentMaterials`).
 *
 * @param loader - Chargeur d'images (`load(url, onLoad)`, comme `TextureLoader`) ; par défaut un
 * `TextureLoader` de three.js (navigateur).
 * @returns Le cache.
 * @example
 * ```ts
 * const textures = createTextureCache(new TextureLoader().setPath("/textures/"));
 * const map = textures.load("noyer.webp");
 * ```
 * @since 0.1.0
 */
export function createTextureCache(loader: ITextureLoader = new TextureLoader()): ITextureCache {
  const entries = new Map<string, IImageEntry>();
  const listeners = new Set<() => void>();
  const notify = (): void => {
    for (const listener of listeners) listener();
  };
  return {
    load(url) {
      const entry = entries.get(url) ?? loadEntry(loader, url, notify);
      entries.set(url, entry);
      const texture = new Texture();
      texture.source = entry.base.source;
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      if (entry.state.loaded) texture.needsUpdate = true;
      else {
        entry.pending.add(texture);
        texture.addEventListener("dispose", () => entry.pending.delete(texture));
      }
      return texture;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      for (const { base } of entries.values()) base.dispose();
      entries.clear();
    },
  };
}
