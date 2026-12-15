import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { dimensionToScreen } from "./screen-geometry";

const VIEW = { zoom: 2, offset: vec2(10, 100) };

describe("dimensionToScreen", () => {
  it("convertit points, flèches et angle vers l'écran", () => {
    const screen = dimensionToScreen(
      {
        value: 5,
        extensionLines: [[vec2(0, 0), vec2(0, 5)]],
        line: [vec2(0, 5), vec2(5, 5)],
        arrows: [{ tip: vec2(5, 5), direction: vec2(0, 1) }],
        textPosition: vec2(2.5, 6),
        textAngle: 0.5,
      },
      VIEW,
    );
    expect(screen).toEqual({
      value: 5,
      extensionLines: [[vec2(10, 100), vec2(10, 90)]],
      line: [vec2(10, 90), vec2(20, 90)],
      arrows: [{ tip: vec2(20, 90), direction: vec2(0, -1) }],
      textPosition: vec2(15, 88),
      textAngle: -0.5,
    });
  });

  it("convertit le centre d'une cote de rayon", () => {
    const screen = dimensionToScreen(
      {
        value: 1,
        extensionLines: [],
        line: [vec2(0, 0), vec2(1, 0)],
        arrows: [],
        center: vec2(1, 1),
        textPosition: vec2(0, 0),
        textAngle: 0,
      },
      VIEW,
    );
    expect(screen.center).toEqual(vec2(12, 98));
  });
});
