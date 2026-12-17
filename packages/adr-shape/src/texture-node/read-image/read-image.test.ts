import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { noiseImage, pixelAt } from "../../test-utils";
import { readImage } from "./read-image";

const INVALID = { code: EShapeErrorCode.INVALID_ARGUMENT };

/** PNG RGB (sans alpha) de 3 × 2 pixels, rouge. */
function redPng(): Promise<Buffer> {
  return sharp({ create: { width: 3, height: 2, channels: 3, background: "#ff0000" } })
    .png()
    .toBuffer();
}

describe("readImage", () => {
  let directory = "";

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "adr-shape-read-"));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("décode un PNG RGBA sans perte", async () => {
    const image = noiseImage(5, 4, 7);
    const png = await sharp(image.data, { raw: { width: 5, height: 4, channels: 4 } })
      .png()
      .toBuffer();
    const decoded = await readImage(png);
    expect(decoded.width).toBe(5);
    expect(decoded.height).toBe(4);
    expect(decoded.data).toBeInstanceOf(Uint8ClampedArray);
    expect([...decoded.data]).toEqual([...image.data]);
  });

  it("lit un fichier et ajoute un alpha opaque à une image RGB", async () => {
    const path = join(directory, "rouge.png");
    await writeFile(path, await redPng());
    const decoded = await readImage(path);
    expect(decoded.data).toHaveLength(3 * 2 * 4);
    expect(pixelAt(decoded, 2, 1)).toEqual([255, 0, 0, 255]);
  });

  it("ramène une image en niveaux de gris sur 16 bits à du RGBA 8 bits", async () => {
    const gray = await sharp(new Uint16Array([0, 32_768, 65_535, 65_535]), {
      raw: { width: 2, height: 2, channels: 1 },
    })
      .toColourspace("grey16")
      .png()
      .toBuffer();
    const decoded = await readImage(gray);
    expect(decoded.data).toHaveLength(2 * 2 * 4);
    expect(pixelAt(decoded, 0, 0)).toEqual([0, 0, 0, 255]);
    expect(pixelAt(decoded, 1, 1)).toEqual([255, 255, 255, 255]);
  });

  it("redresse l'image selon son orientation EXIF", async () => {
    // Orientation 6 : l'image stockée en 3 × 2 s'affiche tournée d'un quart de tour (2 × 3).
    const rotated = await sharp(await redPng())
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer();
    const decoded = await readImage(rotated);
    expect([decoded.width, decoded.height]).toEqual([2, 3]);
  });

  it("refuse une image plus grande que maxPixels, et l'accepte à la limite", async () => {
    const png = await redPng();
    await expect(readImage(png, { maxPixels: 5 })).rejects.toMatchObject(INVALID);
    await expect(readImage(png, { maxPixels: 6 })).resolves.toMatchObject({ width: 3 });
  });

  it("refuse un maxPixels qui n'est pas un entier strictement positif", async () => {
    for (const maxPixels of [0, -1, 2.5]) {
      await expect(readImage(new Uint8Array(1), { maxPixels })).rejects.toMatchObject({
        ...INVALID,
        details: { name: "maxPixels" },
      });
    }
  });

  it("refuse un fichier absent ou un contenu qui n'est pas une image", async () => {
    await expect(readImage(join(directory, "absent.png"))).rejects.toMatchObject(INVALID);
    await expect(readImage(new TextEncoder().encode("pas une image"))).rejects.toThrow(
      /^Lecture de l'image impossible/u,
    );
  });
});
