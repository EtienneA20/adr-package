import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { freePlacement } from "./free-placement";

describe("freePlacement", () => {
  it("place à l'origine, sans rotation ni miroir par défaut", () => {
    expect(freePlacement()).toEqual({
      kind: "free",
      position: { x: 0, y: 0 },
      rotation: 0,
      mirrored: false,
    });
  });

  it("reprend la position, la rotation et le miroir donnés", () => {
    expect(freePlacement(vec2(5, 6), 1, true)).toEqual({
      kind: "free",
      position: { x: 5, y: 6 },
      rotation: 1,
      mirrored: true,
    });
  });
});
