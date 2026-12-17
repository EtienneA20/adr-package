import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { svgToPng } from "./svg-to-png";

/**
 * SVG de test dimensionné en mm.
 *
 * @param width - Largeur (mm).
 * @param height - Hauteur (mm).
 * @returns Le texte SVG.
 */
function svg(width: number, height: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}mm" height="${String(height)}mm" viewBox="0 0 ${String(width)} ${String(height)}"></svg>`;
}

/** Canevas encodés par `svgToPng`. */
let canvases: HTMLCanvasElement[] = [];
/** Espion de l'encodage. */
let toBlob: MockInstance<HTMLCanvasElement["toBlob"]>;
/** Espion de la libération de l'URL. */
let revoke: MockInstance<(typeof URL)["revokeObjectURL"]>;

/**
 * Simule le chargement d'image (réussi ou non).
 *
 * @param ok - Image chargée.
 */
function stubImage(ok = true): void {
  vi.stubGlobal(
    "Image",
    vi.fn(function fakeImage() {
      const image = document.createElement("img");
      queueMicrotask(() => {
        if (ok) image.onload?.(new Event("load"));
        else image.onerror?.(new Event("error"));
      });
      return image;
    }),
  );
}

describe("svgToPng", () => {
  beforeEach(() => {
    canvases = [];
    toBlob = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function encode(
      this: HTMLCanvasElement,
      callback,
    ) {
      canvases.push(this);
      callback(new Blob(["png"], { type: "image/png" }));
    });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:svg");
    revoke = vi.spyOn(URL, "revokeObjectURL").mockReturnValue(undefined);
    stubImage();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("dessine à 4 px par mm par défaut, sur fond transparent", async () => {
    const png = await svgToPng(svg(50, 25));
    expect(png.type).toBe("image/png");
    expect([canvases[0]?.width, canvases[0]?.height]).toEqual([200, 100]);
    expect(revoke).toHaveBeenCalledWith("blob:svg");
  });

  it("respecte la largeur, la densité et le fond demandés", async () => {
    await svgToPng(svg(50, 25), { width: 1000, background: "#ffffff" });
    expect([canvases[0]?.width, canvases[0]?.height]).toEqual([1000, 500]);
    const context = canvases[0]?.getContext("2d");
    expect(context?.fillStyle).toBe("#ffffff");
    await svgToPng(svg(50, 25), { density: 10 });
    expect(canvases[1]?.width).toBe(500);
  });

  it("réduit une image trop grande pour un canevas", async () => {
    await svgToPng(svg(1000, 500), { density: 20 });
    expect([canvases[0]?.width, canvases[0]?.height]).toEqual([8192, 4096]);
  });

  it("refuse un dessin vide et rejette un échec de chargement ou d'encodage", async () => {
    await expect(svgToPng("<svg/>")).rejects.toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
    });
    stubImage(false);
    await expect(svgToPng(svg(10, 10))).rejects.toThrow("rastérisé");
    stubImage();
    toBlob.mockImplementation((callback) => {
      callback(null);
    });
    await expect(svgToPng(svg(10, 10))).rejects.toThrow("PNG");
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    await expect(svgToPng(svg(10, 10))).rejects.toThrow("Canevas");
  });
});
