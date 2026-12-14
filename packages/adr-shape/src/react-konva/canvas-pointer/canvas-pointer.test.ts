import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { canvasPointer } from "./canvas-pointer";

describe("canvasPointer", () => {
  it("convertit un événement en entrée du contrôleur, relative à l'élément", () => {
    const element = document.createElement("div");
    element.getBoundingClientRect = () => new DOMRect(100, 50, 400, 300);
    const input = canvasPointer(
      {
        clientX: 120,
        clientY: 90,
        pointerId: 3,
        button: 0,
        shiftKey: true,
        altKey: false,
        ctrlKey: false,
        metaKey: true,
      },
      element,
      { zoom: 2, offset: vec2(0, 100) },
    );
    expect(input).toEqual({
      point: vec2(10, 30),
      screen: vec2(20, 40),
      pointerId: 3,
      button: 0,
      shift: true,
      alt: false,
      mod: true,
    });
  });
});
