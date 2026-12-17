import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { noiseImage } from "../../test-utils";
import { writeImageFile } from "./write-image-file";

const image = noiseImage(8, 8, 2);

describe("writeImageFile", () => {
  let directory = "";

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "adr-shape-file-"));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("choisit le format d'après l'extension, sans distinction de casse", async () => {
    const png = join(directory, "texture.png");
    const webp = join(directory, "texture.WEBP");
    await writeImageFile(image, png);
    await writeImageFile(image, webp, { quality: 90, lossless: true });
    expect((await sharp(await readFile(png)).metadata()).format).toBe("png");
    expect((await sharp(await readFile(webp)).metadata()).format).toBe("webp");
  });

  it("refuse une extension autre que .png ou .webp", async () => {
    await expect(writeImageFile(image, join(directory, "texture.jpg"))).rejects.toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      details: { name: "path" },
    });
  });

  it("propage l'erreur du système de fichiers quand le dossier n'existe pas", async () => {
    await expect(
      writeImageFile(image, join(directory, "absent", "texture.png")),
    ).rejects.toMatchObject({ code: "ENOENT" });
  });
});
