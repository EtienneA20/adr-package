import { RepeatWrapping, Texture } from "three";
import { describe, expect, it, vi } from "vitest";

import { createTextureCache, type ITextureLoader } from "./texture-cache";

/**
 * Chargeur simulé : l'image arrive quand le test appelle `arrive(url)`.
 *
 * @returns Le chargeur et ses commandes.
 */
function fakeLoader(): {
  readonly loader: ITextureLoader;
  readonly arrive: (url: string) => void;
  readonly urls: string[];
} {
  const callbacks = new Map<string, () => void>();
  const urls: string[] = [];
  return {
    urls,
    loader: {
      load(url, onLoad) {
        urls.push(url);
        const texture = new Texture();
        callbacks.set(url, () => {
          texture.image = { width: 2, height: 2 };
          texture.needsUpdate = true;
          onLoad();
        });
        return texture;
      },
    },
    arrive: (url) => callbacks.get(url)?.(),
  };
}

describe("createTextureCache", () => {
  it("charge chaque URL une fois et renvoie des textures propres qui partagent l'image", () => {
    const { loader, urls } = fakeLoader();
    const cache = createTextureCache(loader);
    const a = cache.load("bois.webp");
    const b = cache.load("bois.webp");
    cache.load("pierre.webp");
    expect(urls).toEqual(["bois.webp", "pierre.webp"]);
    expect(a).not.toBe(b);
    expect(a.source).toBe(b.source);
    a.repeat.set(0.5, 0.5);
    expect(b.repeat.x).toBe(1);
  });

  it("met à jour les textures en attente à l'arrivée de l'image, sans les marquer avant", () => {
    const { loader, arrive } = fakeLoader();
    const cache = createTextureCache(loader);
    const waiting = cache.load("bois.webp");
    const released = cache.load("bois.webp");
    released.dispose();
    expect(waiting.version).toBe(0);
    arrive("bois.webp");
    expect(waiting.version).toBe(1);
    expect(released.version).toBe(0);
    expect(cache.load("bois.webp").version).toBe(1);
  });

  it("répète les textures sur les deux axes", () => {
    const { loader } = fakeLoader();
    const texture = createTextureCache(loader).load("bois.webp");
    expect([texture.wrapS, texture.wrapT]).toEqual([RepeatWrapping, RepeatWrapping]);
  });

  it("libère les images chargées sans toucher aux textures renvoyées, puis recharge", () => {
    const { loader, urls } = fakeLoader();
    const cache = createTextureCache(loader);
    const first = cache.load("bois.webp");
    const disposed = vi.fn();
    first.addEventListener("dispose", disposed);
    const spy = vi.spyOn(Texture.prototype, "dispose");
    cache.dispose();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.contexts[0]).not.toBe(first);
    spy.mockRestore();
    expect(disposed).not.toHaveBeenCalled();
    cache.load("bois.webp");
    expect(urls).toEqual(["bois.webp", "bois.webp"]);
  });

  it("se crée sans chargeur fourni (celui de three.js, qui exige un navigateur)", () => {
    expect(() => {
      createTextureCache().dispose();
    }).not.toThrow();
  });

  it("prévient ses abonnés à chaque image arrivée, une fois les textures prêtes", () => {
    const { loader, arrive } = fakeLoader();
    const cache = createTextureCache(loader);
    const texture = cache.load("bois.webp");
    const versions: number[] = [];
    const stop = cache.subscribe?.(() => versions.push(texture.version));
    arrive("bois.webp");
    expect(versions).toEqual([1]);
    stop?.();
    cache.load("pierre.webp");
    arrive("pierre.webp");
    expect(versions).toEqual([1]);
  });
});
