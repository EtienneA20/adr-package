import { afterEach, describe, expect, it, vi } from "vitest";

import { readImageFile } from "./read-image-file";

/**
 * Remplace `Image` par une image qui se charge (ou échoue) dès qu'on lui donne une source.
 *
 * @param loads - Vrai si l'image se charge.
 */
function stubImage(loads: boolean): void {
  class FakeImage {
    naturalWidth = 640;
    naturalHeight = 480;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_value: string) {
      queueMicrotask(() => {
        (loads ? this.onload : this.onerror)?.();
      });
    }
  }
  vi.stubGlobal("Image", FakeImage);
}

describe("readImageFile", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("lit l'image en data URL et mesure sa taille", async () => {
    stubImage(true);
    const file = new File(["png"], "plan.png", { type: "image/png" });
    const image = await readImageFile(file);
    expect(image).toEqual({ source: "data:image/png;base64,cG5n", width: 640, height: 480 });
  });

  it("refuse un fichier qui n'est pas une image", async () => {
    stubImage(false);
    const file = new File(["texte"], "notes.txt", { type: "text/plain" });
    await expect(readImageFile(file)).rejects.toThrow(
      "Le fichier « notes.txt » n'est pas une image lisible.",
    );
  });

  it("signale un fichier illisible", async () => {
    vi.spyOn(FileReader.prototype, "readAsDataURL").mockImplementation(function (this: FileReader) {
      queueMicrotask(() => {
        this.onerror?.(new ProgressEvent("error") as ProgressEvent<FileReader>);
      });
    });
    await expect(readImageFile(new File([], "vide.png"))).rejects.toThrow(
      "Lecture impossible du fichier « vide.png ».",
    );
  });
});
