import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pixelAt, pixelImage, shapeErrorOf } from "../../test-utils";
import { createThumbnail } from "./create-thumbnail";

describe("createThumbnail", () => {
  it("recadre le carré central puis le redimensionne", () => {
    const image = pixelImage(30, 10, (x) =>
      x >= 10 && x < 20 ? [0, 200, 0, 255] : [200, 0, 0, 255],
    );
    const thumbnail = createThumbnail(image, 4);
    expect([thumbnail.width, thumbnail.height]).toEqual([4, 4]);
    expect(pixelAt(thumbnail, 0, 0)).toEqual([0, 200, 0, 255]);
  });

  it("refuse une taille invalide", () => {
    expect(
      shapeErrorOf(() =>
        createThumbnail(
          pixelImage(2, 2, () => [0, 0, 0, 0]),
          -1,
        ),
      ),
    ).toMatchObject({ code: EShapeErrorCode.INVALID_ARGUMENT });
  });
});
