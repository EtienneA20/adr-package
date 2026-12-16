import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { noiseImage } from "../../test-utils";
import { EImageFormat } from "../image-format";
import { readImage } from "../read-image";
import { writeImage } from "./write-image";

const INVALID = { code: EShapeErrorCode.INVALID_ARGUMENT };
const image = noiseImage(32, 16, 3);

describe("writeImage", () => {
  it("encode un PNG relu à l'identique", async () => {
    const bytes = await writeImage(image, { format: EImageFormat.PNG });
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect((await sharp(bytes).metadata()).format).toBe("png");
    expect([...(await readImage(bytes)).data]).toEqual([...image.data]);
  });

  it("encode un WebP sans perte relu à l'identique", async () => {
    const bytes = await writeImage(image, { format: EImageFormat.WEBP, lossless: true });
    expect((await sharp(bytes).metadata()).format).toBe("webp");
    expect([...(await readImage(bytes)).data]).toEqual([...image.data]);
  });

  it("produit un WebP avec perte plus léger quand la qualité baisse", async () => {
    const large = noiseImage(128, 128, 5);
    const standard = await writeImage(large, { format: EImageFormat.WEBP });
    const low = await writeImage(large, { format: EImageFormat.WEBP, quality: 10 });
    expect(low.byteLength).toBeLessThan(standard.byteLength);
  });

  it("refuse un tampon incohérent, un format inconnu ou une qualité invalide", async () => {
    const broken = { data: new Uint8ClampedArray(3), width: 1, height: 1 };
    await expect(writeImage(broken, { format: EImageFormat.PNG })).rejects.toMatchObject(INVALID);
    await expect(
      // @ts-expect-error -- format hors de l'énumération
      writeImage(image, { format: "jpeg" }),
    ).rejects.toMatchObject({ ...INVALID, details: { name: "format" } });
    await expect(
      writeImage(image, { format: EImageFormat.WEBP, quality: 0 }),
    ).rejects.toMatchObject({ ...INVALID, details: { name: "quality" } });
  });

  it("traduit l'échec de l'encodeur : WebP est limité à 16 383 pixels de côté", async () => {
    const wide = { data: new Uint8ClampedArray(16_384 * 4), width: 16_384, height: 1 };
    await expect(writeImage(wide, { format: EImageFormat.WEBP })).rejects.toThrow(
      /^Encodage de l'image impossible/u,
    );
  });
});
