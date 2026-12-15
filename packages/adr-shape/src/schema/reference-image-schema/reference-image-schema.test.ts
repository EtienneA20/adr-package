import { describe, expect, it } from "vitest";

import { referenceImageSchema } from "./reference-image-schema";

const reference = {
  id: "r",
  name: "Photo",
  source: "data:image/png;base64,AAAA",
  width: 400,
  height: 300,
  position: { x: -10, y: 5 },
  rotation: 0.1,
  scale: 0.25,
  opacity: 0.5,
  visible: true,
  locked: false,
};

describe("referenceImageSchema", () => {
  it("accepte un calque complet", () => {
    expect(referenceImageSchema.parse(reference)).toEqual(reference);
  });

  it("refuse une échelle nulle, une taille négative ou une opacité hors de [0, 1]", () => {
    for (const invalid of [{ scale: 0 }, { width: -1 }, { opacity: 1.5 }]) {
      expect(referenceImageSchema.safeParse({ ...reference, ...invalid }).success).toBe(false);
    }
  });
});
