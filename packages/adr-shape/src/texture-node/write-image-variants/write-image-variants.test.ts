import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { noiseImage } from "../../test-utils";
import { EImageFormat } from "../image-format";
import { writeImageVariants } from "./write-image-variants";

const INVALID = { code: EShapeErrorCode.INVALID_ARGUMENT };
const image = noiseImage(64, 32, 4);

describe("writeImageVariants", () => {
  let directory = "";

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "adr-shape-variants-"));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("écrit une variante par taille dans un dossier créé au besoin", async () => {
    const target = join(directory, "textures", "bois");
    const files = await writeImageVariants(image, {
      directory: target,
      name: "noyer",
      sizes: [32, 16],
      format: EImageFormat.WEBP,
    });
    expect(files.map(({ size, path }) => [size, path])).toEqual([
      [32, join(target, "noyer-32.webp")],
      [16, join(target, "noyer-16.webp")],
    ]);
    for (const file of files) {
      expect((await stat(file.path)).size).toBe(file.bytes);
    }
    // Lire par un tampon : sharp garde un fichier ouvert (et verrouillé sous Windows) en cache.
    const metadata = await sharp(await readFile(join(target, "noyer-16.webp"))).metadata();
    expect([metadata.format, metadata.width, metadata.height]).toEqual(["webp", 16, 8]);
  });

  it("écrit des PNG avec la qualité fournie ignorée", async () => {
    const files = await writeImageVariants(image, {
      directory,
      name: "érable",
      sizes: [8],
      format: EImageFormat.PNG,
      quality: 50,
    });
    expect(files[0]?.path).toBe(join(directory, "érable-8.png"));
  });

  it("refuse un nom vide, un séparateur de dossier, . ou ..", async () => {
    for (const name of ["", "a/b", String.raw`a\b`, ".", ".."]) {
      await expect(
        writeImageVariants(image, { directory, name, sizes: [8], format: EImageFormat.PNG }),
      ).rejects.toMatchObject({ ...INVALID, details: { name: "name" } });
    }
  });

  it("refuse un format, une qualité ou une taille invalides", async () => {
    const options = { directory, name: "t", sizes: [8], format: EImageFormat.WEBP };
    await expect(
      // @ts-expect-error -- format hors de l'énumération
      writeImageVariants(image, { ...options, format: "gif" }),
    ).rejects.toMatchObject({ ...INVALID, details: { name: "format" } });
    await expect(writeImageVariants(image, { ...options, quality: 200 })).rejects.toMatchObject(
      INVALID,
    );
    await expect(writeImageVariants(image, { ...options, sizes: [0] })).rejects.toMatchObject(
      INVALID,
    );
  });
});
